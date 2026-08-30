import { useMemo, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categorySections as staticSections } from "@/data/store-data";
import { useAllCategories, useCategorySections } from "@/hooks/useCategories";
import {
  categoriesInSection,
  getDetailOptions,
  normalizeCatalogCategories,
  sectionLabel,
  selectionDisplayLabel,
  type PartnerServiceSelection,
} from "@/lib/service-catalog";
import { cn } from "@/lib/utils";

type Props = {
  value: PartnerServiceSelection[];
  onChange: (items: PartnerServiceSelection[]) => void;
  onError?: (message: string) => void;
};

export function ServiceCascadePicker({ value, onChange, onError }: Props) {
  const { data: dbSections } = useCategorySections();
  const { data: dbCategories } = useAllCategories(null);

  const sections = dbSections?.length ? dbSections : staticSections;
  const catalog = useMemo(() => normalizeCatalogCategories(dbCategories), [dbCategories]);

  const [sectionId, setSectionId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [detailId, setDetailId] = useState("");
  const [customDetail, setCustomDetail] = useState("");

  const subCategories = useMemo(
    () => (sectionId ? categoriesInSection(catalog, sectionId) : []),
    [catalog, sectionId],
  );

  const detailOptions = useMemo(
    () => (sectionId && categoryId ? getDetailOptions(catalog, sectionId, categoryId) : []),
    [catalog, sectionId, categoryId],
  );

  const showCustomDetail = Boolean(categoryId && detailOptions.length === 0);
  const showDetailSelect = detailOptions.length > 0;

  const resetDraft = () => {
    setSectionId("");
    setCategoryId("");
    setDetailId("");
    setCustomDetail("");
  };

  const handleSectionChange = (id: string) => {
    setSectionId(id);
    setCategoryId("");
    setDetailId("");
    setCustomDetail("");
  };

  const handleCategoryChange = (id: string) => {
    setCategoryId(id);
    setDetailId("");
    setCustomDetail("");
  };

  const addSelection = () => {
    if (!sectionId) {
      onError?.("اختر القسم الرئيسي");
      return;
    }
    if (!categoryId) {
      onError?.("اختر القسم الفرعي");
      return;
    }
    const cat = subCategories.find((c) => c.id === categoryId);
    if (!cat) return;

    if (showDetailSelect && !detailId) {
      onError?.("اختر الخدمة الدقيقة أو اكتبها يدوياً");
      return;
    }
    if (showCustomDetail && !customDetail.trim() && !detailId) {
      onError?.("اكتب اسم الخدمة الدقيقة");
      return;
    }

    const detail = detailOptions.find((d) => d.id === detailId);
    const sel: PartnerServiceSelection = {
      sectionId,
      sectionLabel: sectionLabel(sections, sectionId, "ar"),
      categoryId: cat.id,
      categoryLabel: cat.name,
      detailId: detail?.id,
      detailLabel: detail?.label,
      customDetail: showCustomDetail ? customDetail.trim() : undefined,
    };

    const key = `${sel.sectionId}:${sel.categoryId}:${sel.detailId || ""}:${sel.customDetail || ""}`;
    const exists = value.some(
      (v) => `${v.sectionId}:${v.categoryId}:${v.detailId || ""}:${v.customDetail || ""}` === key,
    );
    if (exists) {
      onError?.("هذه الخدمة مضافة مسبقاً");
      return;
    }

    onChange([...value, sel]);
    resetDraft();
  };

  const removeAt = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <Label>الخدمات المقدّمة *</Label>
      <p className="text-[11px] text-muted-foreground leading-relaxed">
        اختر القسم ثم الفرعي ثم الخدمة الدقيقة من قائمة الموقع، أو اكتب الخدمة إذا لم تكن موجودة.
      </p>

      <div className="space-y-2 rounded-xl border bg-muted/20 p-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">1 — القسم الرئيسي</Label>
          <Select value={sectionId} onValueChange={handleSectionChange}>
            <SelectTrigger>
              <SelectValue placeholder="اختر القسم" />
            </SelectTrigger>
            <SelectContent>
              {sections.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {sectionId && (
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">2 — القسم الفرعي</Label>
            <Select value={categoryId} onValueChange={handleCategoryChange}>
              <SelectTrigger>
                <SelectValue placeholder={subCategories.length ? "اختر الفرع" : "لا توجد فروع"} />
              </SelectTrigger>
              <SelectContent>
                {subCategories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {categoryId && showDetailSelect && (
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">3 — الخدمة الدقيقة</Label>
            <Select value={detailId} onValueChange={setDetailId}>
              <SelectTrigger>
                <SelectValue placeholder="اختر الخدمة" />
              </SelectTrigger>
              <SelectContent>
                {detailOptions.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {categoryId && showCustomDetail && (
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">3 — الخدمة الدقيقة (اكتبها)</Label>
            <Input
              value={customDetail}
              onChange={(e) => setCustomDetail(e.target.value)}
              placeholder="مثال: صيانة مكيفات شباك، تركيب سخان…"
            />
          </div>
        )}

        <Button type="button" variant="secondary" size="sm" className="w-full mt-1" onClick={addSelection}>
          <Plus className="h-4 w-4 ml-1" />
          إضافة للقائمة
        </Button>
      </div>

      {value.length > 0 && (
        <ul className="space-y-2">
          {value.map((sel, i) => (
            <li
              key={`${sel.sectionId}-${sel.categoryId}-${sel.detailId || sel.customDetail}-${i}`}
              className="flex items-start justify-between gap-2 rounded-xl border border-primary/25 bg-primary/5 px-3 py-2 text-sm"
            >
              <span className="flex items-start gap-2 min-w-0">
                <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span className="leading-snug">{selectionDisplayLabel(sel, "ar")}</span>
              </span>
              <button
                type="button"
                onClick={() => removeAt(i)}
                className={cn("text-muted-foreground hover:text-destructive shrink-0 p-0.5")}
                aria-label="إزالة"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
