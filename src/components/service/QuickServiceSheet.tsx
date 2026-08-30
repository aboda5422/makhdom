import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ClipboardList, Loader2, Mic, MicOff, Wrench, X } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProblemMediaAttachments, type ProblemAttachment } from "@/components/service/ProblemMediaAttachments";
import { categories, categorySections } from "@/data/store-data";
import { useLanguage } from "@/contexts/LanguageContext";
import { useServiceRequest } from "@/contexts/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import {
  catalogForAi,
  fileToBase64,
  suggestServicesLocal,
  suggestionsFromIds,
  type ServiceSuggestion,
} from "@/lib/service-suggest";

type QuickServiceSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

function getSpeechRecognition(): SpeechRecognitionLike | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

export function QuickServiceSheet({ open, onOpenChange }: QuickServiceSheetProps) {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { addService, setDraft } = useServiceRequest();
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<ProblemAttachment[]>([]);
  const [suggestions, setSuggestions] = useState<ServiceSuggestion[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [userPicked, setUserPicked] = useState(false);
  const [pickerSection, setPickerSection] = useState("popular");
  const [listening, setListening] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const selected =
    suggestions.find((s) => s.category.id === selectedId) ||
    (selectedId ? suggestionsFromIds([selectedId])[0] : undefined);

  useEffect(() => {
    if (!open) {
      stopListening();
      return;
    }
    setTimeout(() => textareaRef.current?.focus(), 250);
  }, [open]);

  useEffect(() => {
    if (open && location.pathname === "/checkout") onOpenChange(false);
  }, [location.pathname, open, onOpenChange]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const query = text.trim();
    const firstImage = attachments.find((a) => a.kind === "image");

    if (query.length < 2 && !firstImage) {
      if (!userPicked) {
        setSuggestions([]);
        setSelectedId(null);
      }
      return;
    }

    if (query.length >= 2) {
      const local = suggestServicesLocal(query, 3);
      setSuggestions(local);
      if (!userPicked && local[0]) {
        setSelectedId(local[0].category.id);
        setPickerSection(local[0].section.id);
      }
    }

    debounceRef.current = setTimeout(() => {
      void refineWithAi(query, firstImage);
    }, 450);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [text, attachments, userPicked]);

  const refineWithAi = async (query: string, image?: ProblemAttachment) => {
    if (query.length < 2 && !image) return;
    setAiLoading(true);
    try {
      const body: Record<string, unknown> = {
        text: query,
        catalog: catalogForAi(),
      };
      if (image) {
        body.image_base64 = await fileToBase64(image.file);
        body.mime = image.file.type || "image/jpeg";
      }
      const { data, error } = await supabase.functions.invoke("ai-suggest-service", { body });
      if (error) throw error;
      const ids = Array.isArray(data?.category_ids) ? data.category_ids : [];
      const next = suggestionsFromIds(ids);
      if (next.length) {
        setSuggestions(next);
        if (!userPicked) {
          setSelectedId(next[0].category.id);
          setPickerSection(next[0].section.id);
        }
      }
    } catch {
      // local suggestions already shown
    } finally {
      setAiLoading(false);
    }
  };

  const stopListening = () => {
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    setListening(false);
  };

  const toggleVoice = () => {
    setSpeechError("");
    if (listening) {
      stopListening();
      return;
    }
    const rec = getSpeechRecognition();
    if (!rec) {
      setSpeechError(t("التسجيل الصوتي غير متاح في هذا المتصفح — اكتب المشكلة", "Voice is not available in this browser — type the issue"));
      return;
    }
    rec.lang = lang === "ar" ? "ar-SA" : "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (event) => {
      let finalChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const row = event.results[i];
        if (row.isFinal) finalChunk += row[0].transcript;
      }
      if (finalChunk.trim()) {
        setUserPicked(false);
        setText((prev) => {
          const spacer = prev && !prev.endsWith(" ") ? " " : "";
          return `${prev}${spacer}${finalChunk.trim()}`;
        });
      }
    };
    rec.onerror = () => {
      setListening(false);
      setSpeechError(t("تعذر بدء التسجيل. يمكنك الكتابة.", "Could not start recording. You can type."));
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  const pickCategory = (id: string) => {
    setSelectedId(id);
    setUserPicked(true);
    const extra = suggestionsFromIds([id]);
    if (extra[0]) setPickerSection(extra[0].section.id);
    setSuggestions((prev) => {
      const merged = [...extra, ...prev.filter((s) => s.category.id !== id)];
      return merged.slice(0, 3);
    });
  };

  const handleSend = () => {
    if (!selected) return;
    addService(selected.category);
    setDraft({ description: text.trim(), attachments });
    stopListening();
    onOpenChange(false);
    navigate("/cart");
  };

  const canSend = Boolean(selected) && (text.trim().length > 0 || attachments.length > 0);

  return (
    <Sheet open={open} onOpenChange={(next) => {
      if (!next) stopListening();
      onOpenChange(next);
    }}>
      <SheetContent
        side="bottom"
        hideClose
        className="h-[90vh] p-0 rounded-t-3xl overflow-hidden flex flex-col !z-[70] [&>button]:hidden"
      >
        <div className="bg-[#0F2744] text-white px-4 pt-4 pb-3 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <div className="bg-[#C9A227]/20 rounded-full p-2">
                <Wrench className="h-5 w-5 text-[#C9A227]" />
              </div>
              <div className="min-w-0">
                <h2 className="font-heading font-bold text-base">{t("طلب خدمة", "Request a service")}</h2>
                <p className="text-xs text-white/65 truncate">
                  {t("اكتب أو سجّل وصف المشكلة — نقترح القسم تلقائياً", "Type or record the issue — we suggest the section")}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="p-2 rounded-full hover:bg-white/10"
              aria-label={t("إغلاق", "Close")}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          <div className="relative">
            <Textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => {
                setUserPicked(false);
                setText(e.target.value);
              }}
              placeholder={t("مثال: تسريب في الحمام، المكيف لا يبرد...", "e.g. bathroom leak, AC not cooling...")}
              className="min-h-[120px] pr-12 text-base"
            />
            <button
              type="button"
              onClick={toggleVoice}
              className={cn(
                "absolute top-2 left-2 rounded-full p-2 transition-colors",
                listening ? "bg-red-500 text-white animate-pulse" : "bg-muted text-foreground hover:bg-muted/80"
              )}
              aria-label={listening ? t("إيقاف التسجيل", "Stop recording") : t("تسجيل صوت", "Record voice")}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
          </div>
          {listening && (
            <p className="text-xs text-red-600">{t("جارٍ الاستماع... تحدّث الآن", "Listening... speak now")}</p>
          )}
          {speechError && <p className="text-xs text-muted-foreground">{speechError}</p>}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">{t("القسم والخدمة", "Section & service")}</p>
              {aiLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
            </div>

            {suggestions.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">{t("اقتراح حسب وصفك — اضغط للاختيار", "Suggested from your description — tap to select")}</p>
                {suggestions.map((s) => {
                  const active = selectedId === s.category.id;
                  return (
                    <button
                      key={s.category.id}
                      type="button"
                      onClick={() => pickCategory(s.category.id)}
                      className={cn(
                        "w-full text-right rounded-xl border px-3 py-2.5 transition-colors",
                        active ? "border-primary bg-primary/10" : "hover:bg-muted"
                      )}
                    >
                      <p className="text-[11px] text-muted-foreground">
                        {lang === "ar" ? s.section.title : s.section.titleEn}
                      </p>
                      <p className="text-sm font-semibold">
                        {s.category.icon} {lang === "ar" ? s.category.name : s.category.nameEn}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            <div>
              <Label className="text-xs text-muted-foreground">{t("القسم", "Section")}</Label>
              <Select
                value={pickerSection}
                onValueChange={(id) => {
                  setPickerSection(id);
                  const first = categories.find((c) => c.section === id);
                  if (first) pickCategory(first.id);
                }}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={t("اختر القسم", "Choose section")} />
                </SelectTrigger>
                <SelectContent className="z-[80]">
                  {categorySections.map((section) => (
                    <SelectItem key={section.id} value={section.id}>
                      {lang === "ar" ? section.title : section.titleEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground">{t("الخدمة", "Service")}</Label>
              <Select
                value={selectedId ?? undefined}
                onValueChange={pickCategory}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={t("اختر الخدمة", "Choose service")} />
                </SelectTrigger>
                <SelectContent className="z-[80]">
                  {categories
                    .filter((c) => c.section === pickerSection)
                    .map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.icon} {lang === "ar" ? cat.name : cat.nameEn}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <ProblemMediaAttachments attachments={attachments} onChange={setAttachments} />
        </div>

        <div className="shrink-0 border-t bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button className="w-full h-12 text-base gap-2" disabled={!canSend} onClick={handleSend}>
            <ClipboardList className="h-4 w-4" />
            {t("إضافة إلى قائمة طلباتي", "Add to my requests")}
          </Button>
          {selected && (
            <p className="text-[11px] text-muted-foreground text-center mt-2">
              {t("يُضاف إلى القائمة ثم تكمله من طلباتك:", "Added to your list, then complete it from requests:")}{" "}
              {lang === "ar" ? selected.section.title : selected.section.titleEn}
              {" — "}
              {lang === "ar" ? selected.category.name : selected.category.nameEn}
            </p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
