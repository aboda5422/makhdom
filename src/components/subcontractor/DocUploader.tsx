import { useState, type ReactNode } from "react";
import { FileText, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import type { UploadedDoc } from "@/lib/company-apply";
import { fileToUploadedDoc, readFileAsDataUrl } from "@/lib/company-apply";

const MAX_MB = 2;

export function DocUploader({
  value,
  onChange,
  label,
  accept = "image/*,.pdf,application/pdf",
  icon,
  required,
}: {
  value: UploadedDoc | null;
  onChange: (v: UploadedDoc | null) => void;
  label: string;
  accept?: string;
  icon?: ReactNode;
  required?: boolean;
}) {
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File | null) => {
    if (!file) return;
    if (file.size > MAX_MB * 1024 * 1024) {
      toast.error(`حجم الملف أكبر من ${MAX_MB}MB`);
      return;
    }
    setBusy(true);
    try {
      const dataUrl = file.type.startsWith("image/") ? await readFileAsDataUrl(file) : undefined;
      onChange(fileToUploadedDoc(file, dataUrl));
    } catch (err: any) {
      toast.error(err?.message || "تعذّر رفع الملف");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium flex items-center gap-1.5">
        {icon}
        <span>
          {label}
          {required ? " *" : ""}
        </span>
      </label>
      {value ? (
        <div className="flex items-center justify-between gap-2 border rounded-xl p-2.5 bg-muted/30">
          <div className="flex items-center gap-2 min-w-0">
            {value.dataUrl && value.type.startsWith("image/") ? (
              <img src={value.dataUrl} alt="" className="h-9 w-9 rounded-md object-cover shrink-0" />
            ) : (
              <FileText className="h-4 w-4 text-primary shrink-0" />
            )}
            <span className="text-xs truncate">{value.name}</span>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-muted-foreground hover:text-destructive shrink-0"
            aria-label="إزالة الملف"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <label className="flex items-center justify-center gap-2 border-2 border-dashed border-border rounded-xl p-3 cursor-pointer hover:border-primary text-xs text-muted-foreground hover:text-primary">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          <span>{busy ? "جاري الرفع…" : "اختر ملفاً (≤ 2MB)"}</span>
          <input
            type="file"
            accept={accept}
            className="hidden"
            disabled={busy}
            onChange={(e) => {
              void handleFile(e.target.files?.[0] ?? null);
              e.target.value = "";
            }}
          />
        </label>
      )}
    </div>
  );
}
