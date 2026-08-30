import { useRef, useState } from "react";
import { ImagePlus, Loader2, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { compressMediaFile, formatFileSize } from "@/lib/media-compress";

export type ProblemAttachment = {
  id: string;
  file: File;
  previewUrl: string;
  kind: "image" | "video";
  sizeLabel: string;
};

const MAX_IMAGES = 4;
const MAX_VIDEOS = 1;
const MAX_RAW_IMAGE_MB = 15;
const MAX_RAW_VIDEO_MB = 40;

type ProblemMediaAttachmentsProps = {
  attachments: ProblemAttachment[];
  onChange: (items: ProblemAttachment[]) => void;
  disabled?: boolean;
};

export function ProblemMediaAttachments({ attachments, onChange, disabled }: ProblemMediaAttachmentsProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const imageCount = attachments.filter((a) => a.kind === "image").length;
  const videoCount = attachments.filter((a) => a.kind === "video").length;

  const addFiles = async (files: FileList | null, kind: "image" | "video") => {
    if (!files?.length || disabled) return;

    const limit = kind === "image" ? MAX_IMAGES : MAX_VIDEOS;
    const current = kind === "image" ? imageCount : videoCount;
    const remaining = limit - current;
    if (remaining <= 0) {
      toast({
        title: t("حد أقصى", "Limit reached"),
        description:
          kind === "image"
            ? t(`يمكنك إرفاق ${MAX_IMAGES} صور كحد أقصى`, `Up to ${MAX_IMAGES} images`)
            : t("يمكنك إرفاق فيديو واحد فقط", "One video only"),
        variant: "destructive",
      });
      return;
    }

    setBusy(true);
    const next = [...attachments];

    try {
      for (const raw of Array.from(files).slice(0, remaining)) {
        const isImage = raw.type.startsWith("image/");
        const isVideo = raw.type.startsWith("video/");
        if (kind === "image" && !isImage) continue;
        if (kind === "video" && !isVideo) continue;

        const maxMb = kind === "image" ? MAX_RAW_IMAGE_MB : MAX_RAW_VIDEO_MB;
        if (raw.size > maxMb * 1024 * 1024) {
          toast({
            title: t("ملف كبير", "File too large"),
            description: t(`الحد قبل الضغط ${maxMb}MB`, `Max ${maxMb}MB before compression`),
            variant: "destructive",
          });
          continue;
        }

        const compressed = await compressMediaFile(raw);
        const previewUrl = URL.createObjectURL(compressed);
        next.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          file: compressed,
          previewUrl,
          kind,
          sizeLabel: formatFileSize(compressed.size),
        });
      }
      onChange(next);
    } catch (err: any) {
      toast({
        title: t("تعذّر المعالجة", "Processing failed"),
        description: err?.message || t("حاول مرة أخرى", "Try again"),
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const removeAttachment = (id: string) => {
    const item = attachments.find((a) => a.id === id);
    if (item) URL.revokeObjectURL(item.previewUrl);
    onChange(attachments.filter((a) => a.id !== id));
  };

  return (
    <div className="mt-3 space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || busy || imageCount >= MAX_IMAGES}
          onClick={() => imageInputRef.current?.click()}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin ml-1" /> : <ImagePlus className="h-4 w-4 ml-1" />}
          {t("إرفاق صور", "Attach photos")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || busy || videoCount >= MAX_VIDEOS}
          onClick={() => videoInputRef.current?.click()}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin ml-1" /> : <Video className="h-4 w-4 ml-1" />}
          {t("إرفاق فيديو", "Attach video")}
        </Button>
      </div>

      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          void addFiles(e.target.files, "image");
          e.target.value = "";
        }}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => {
          void addFiles(e.target.files, "video");
          e.target.value = "";
        }}
      />

      <p className="text-[11px] text-muted-foreground leading-relaxed">
        {t(
          "تُضغط الصور تلقائياً إلى ~100KB. الفيديو يُضغط ويُحدّ بـ15 ثانية لتخفيف الحمل على السيرفر.",
          "Images auto-compress to ~100KB. Video is compressed and capped at 15s to reduce server load.",
        )}
      </p>

      {attachments.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {attachments.map((item) => (
            <div key={item.id} className="relative rounded-xl border overflow-hidden bg-muted/20">
              {item.kind === "image" ? (
                <img src={item.previewUrl} alt="" className="h-24 w-full object-cover" />
              ) : (
                <video src={item.previewUrl} className="h-24 w-full object-cover" muted playsInline />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-black/55 px-2 py-1 text-[10px] text-white flex items-center justify-between gap-1">
                <span>{item.kind === "image" ? t("صورة", "Photo") : t("فيديو", "Video")}</span>
                <span dir="ltr">{item.sizeLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => removeAttachment(item.id)}
                className="absolute top-1 left-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                aria-label={t("إزالة", "Remove")}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
