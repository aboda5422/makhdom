const TARGET_IMAGE_BYTES = 100 * 1024;
const MAX_IMAGE_DIMENSION = 1600;
const MIN_JPEG_QUALITY = 0.35;

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("تعذّر ضغط الصورة"))),
      type,
      quality,
    );
  });
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("تعذّر قراءة الصورة"));
    };
    img.src = url;
  });
}

function drawImageToCanvas(img: HTMLImageElement, maxDim: number): HTMLCanvasElement {
  let width = img.naturalWidth;
  let height = img.naturalHeight;
  const scale = Math.min(1, maxDim / Math.max(width, height));
  width = Math.max(1, Math.round(width * scale));
  height = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("تعذّر معالجة الصورة");
  ctx.drawImage(img, 0, 0, width, height);
  return canvas;
}

/** Compress image to ~100KB JPEG using canvas resize + quality tuning. */
export async function compressImage(file: File, targetBytes = TARGET_IMAGE_BYTES): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("الملف ليس صورة");
  }

  const img = await loadImageFromFile(file);
  let maxDim = MAX_IMAGE_DIMENSION;
  let canvas = drawImageToCanvas(img, maxDim);

  let quality = 0.82;
  let blob = await canvasToBlob(canvas, "image/jpeg", quality);

  while (blob.size > targetBytes && quality > MIN_JPEG_QUALITY) {
    quality -= 0.07;
    blob = await canvasToBlob(canvas, "image/jpeg", quality);
  }

  while (blob.size > targetBytes && maxDim > 640) {
    maxDim = Math.round(maxDim * 0.85);
    canvas = drawImageToCanvas(img, maxDim);
    quality = 0.75;
    blob = await canvasToBlob(canvas, "image/jpeg", quality);
    while (blob.size > targetBytes && quality > MIN_JPEG_QUALITY) {
      quality -= 0.07;
      blob = await canvasToBlob(canvas, "image/jpeg", quality);
    }
  }

  const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
  return new File([blob], `${baseName}.jpg`, { type: "image/jpeg", lastModified: Date.now() });
}

function pickVideoMimeType(): string {
  const candidates = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
    "video/mp4",
  ];
  return candidates.find((t) => MediaRecorder.isTypeSupported(t)) || "video/webm";
}

function waitForEvent(target: EventTarget, event: string): Promise<Event> {
  return new Promise((resolve, reject) => {
    const onOk = (ev: Event) => {
      cleanup();
      resolve(ev);
    };
    const onErr = () => {
      cleanup();
      reject(new Error("تعذّر معالجة الفيديو"));
    };
    const cleanup = () => {
      target.removeEventListener(event, onOk);
      target.removeEventListener("error", onErr);
    };
    target.addEventListener(event, onOk, { once: true });
    target.addEventListener("error", onErr, { once: true });
  });
}

/** Re-encode video at lower resolution/bitrate to reduce upload size. */
export async function compressVideo(
  file: File,
  opts: {
    maxWidth?: number;
    maxDurationSec?: number;
    videoBitsPerSecond?: number;
    maxOutputBytes?: number;
  } = {},
): Promise<File> {
  const {
    maxWidth = 720,
    maxDurationSec = 15,
    videoBitsPerSecond = 450_000,
    maxOutputBytes = 2.5 * 1024 * 1024,
  } = opts;

  if (!file.type.startsWith("video/")) {
    throw new Error("الملف ليس فيديو");
  }

  if (typeof MediaRecorder === "undefined" || typeof HTMLCanvasElement.prototype.captureStream !== "function") {
    if (file.size <= maxOutputBytes) return file;
    throw new Error("المتصفح لا يدعم ضغط الفيديو — استخدم مقطعاً أقصر");
  }

  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.src = url;
  video.muted = true;
  video.playsInline = true;
  video.preload = "metadata";

  try {
    await waitForEvent(video, "loadedmetadata");
    const duration = Math.min(Number.isFinite(video.duration) ? video.duration : maxDurationSec, maxDurationSec);
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new Error("مدة الفيديو غير صالحة");
    }

    const scale = Math.min(1, maxWidth / video.videoWidth);
    const width = Math.max(2, Math.round((video.videoWidth * scale) / 2) * 2);
    const height = Math.max(2, Math.round((video.videoHeight * scale) / 2) * 2);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("تعذّر معالجة الفيديو");

    const mimeType = pickVideoMimeType();
    const stream = canvas.captureStream(24);
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond });
    const chunks: Blob[] = [];

    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    const stopped = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
      recorder.onerror = () => reject(new Error("فشل ضغط الفيديو"));
    });

    recorder.start(250);
    video.currentTime = 0;
    await video.play();

    await new Promise<void>((resolve) => {
      const onTimeUpdate = () => {
        ctx.drawImage(video, 0, 0, width, height);
        if (video.currentTime >= duration - 0.08 || video.ended) {
          video.removeEventListener("timeupdate", onTimeUpdate);
          video.pause();
          resolve();
        }
      };
      video.addEventListener("timeupdate", onTimeUpdate);
    });

    recorder.stop();
    const blob = await stopped;

    if (blob.size > maxOutputBytes) {
      throw new Error("الفيديو كبير حتى بعد الضغط — استخدم مقطعاً أقصر (15 ثانية كحد أقصى)");
    }

    const ext = mimeType.includes("mp4") ? "mp4" : "webm";
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "") || "video"}.${ext}`, {
      type: mimeType,
      lastModified: Date.now(),
    });
  } finally {
    URL.revokeObjectURL(url);
    video.removeAttribute("src");
    video.load();
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function compressMediaFile(file: File): Promise<File> {
  if (file.type.startsWith("image/")) {
    return compressImage(file);
  }
  if (file.type.startsWith("video/")) {
    return compressVideo(file);
  }
  throw new Error("نوع الملف غير مدعوم");
}
