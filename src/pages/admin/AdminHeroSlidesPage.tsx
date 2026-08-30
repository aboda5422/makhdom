import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Image as ImageIcon, Loader2, Plus, Save, Trash2 } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import ImageUpload from "@/components/admin/ImageUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { guardLegacyWrite } from "@/lib/legacy-isolation";
import {
  DEFAULT_HERO_SLIDES,
  HERO_ICONS,
  HERO_SLIDES_SETTING_KEY,
  useHeroSlides,
  type HeroIconKey,
  type HeroSlideRecord,
} from "@/data/hero-slides";

const ICON_LABELS: Record<HeroIconKey, string> = {
  truck: "شاحنة",
  shield: "درع",
  users: "فريق",
  wrench: "أداة",
  star: "نجمة",
  clock: "ساعة",
};

const AdminHeroSlidesPage = () => {
  const queryClient = useQueryClient();
  const { data, isLoading } = useHeroSlides();
  const [slides, setSlides] = useState<HeroSlideRecord[]>(DEFAULT_HERO_SLIDES);

  useEffect(() => {
    if (data?.length) setSlides(data);
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: async (next: HeroSlideRecord[]) => {
      guardLegacyWrite("حفظ صور الواجهة");
      const cleaned = next.filter((s) => s.image.trim());
      if (!cleaned.length) throw new Error("أضف صورة واحدة على الأقل");
      const { error } = await supabase
        .from("store_settings")
        .upsert({ key: HERO_SLIDES_SETTING_KEY, value: cleaned }, { onConflict: "key" });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["store-settings", HERO_SLIDES_SETTING_KEY] });
      toast.success("تم حفظ شرائح الواجهة");
    },
    onError: (e: any) => toast.error(e?.message || "تعذر الحفظ"),
  });

  const updateSlide = (index: number, patch: Partial<HeroSlideRecord>) => {
    setSlides((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  };

  const addSlide = () => {
    setSlides((prev) => [
      ...prev,
      {
        id: `slide-${Date.now()}`,
        image: "",
        icon: "star",
        titleAr: "",
        titleEn: "",
        subtitleAr: "",
        subtitleEn: "",
      },
    ]);
  };

  const removeSlide = (index: number) => {
    setSlides((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  return (
    <AdminLayout title="صور الواجهة">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading font-bold text-lg flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-primary" />
              شرائح الصفحة الرئيسية
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              عدّل الصور أو استبدلها، مع العنوان والنص الظاهر فوق الصورة.
            </p>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={addSlide}>
              <Plus className="h-4 w-4 ml-1" />
              إضافة شريحة
            </Button>
            <Button
              type="button"
              onClick={() => saveMutation.mutate(slides)}
              disabled={saveMutation.isPending || isLoading}
            >
              {saveMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin ml-1" />
              ) : (
                <Save className="h-4 w-4 ml-1" />
              )}
              حفظ التغييرات
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {slides.map((slide, index) => {
              const Icon = HERO_ICONS[slide.icon] || HERO_ICONS.shield;
              return (
                <Card key={slide.id}>
                  <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base">شريحة {index + 1}</CardTitle>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => removeSlide(index)}
                      disabled={slides.length <= 1}
                      aria-label="حذف الشريحة"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {slide.image && (
                      <div className="relative overflow-hidden rounded-xl border bg-[#0F2744] aspect-[16/9]">
                        <img src={slide.image} alt={slide.titleAr || "شريحة"} className="absolute inset-0 h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F2744]/80 to-transparent" />
                        <div className="absolute bottom-3 right-3 flex items-center gap-2 text-white">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C9A227]/90 text-[#0F2744]">
                            <Icon className="h-4 w-4" />
                          </div>
                          <span className="text-sm font-semibold">{slide.titleAr || "بدون عنوان"}</span>
                        </div>
                      </div>
                    )}

                    <ImageUpload
                      folder="hero"
                      label="صورة الشريحة"
                      value={slide.image}
                      onChange={(url) => updateSlide(index, { image: url })}
                    />

                    <div>
                      <Label>الأيقونة</Label>
                      <Select
                        value={slide.icon}
                        onValueChange={(v) => updateSlide(index, { icon: v as HeroIconKey })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(Object.keys(ICON_LABELS) as HeroIconKey[]).map((key) => (
                            <SelectItem key={key} value={key}>
                              {ICON_LABELS[key]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <Label>العنوان (عربي)</Label>
                        <Input
                          className="mt-1"
                          value={slide.titleAr}
                          onChange={(e) => updateSlide(index, { titleAr: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label>العنوان (English)</Label>
                        <Input
                          className="mt-1"
                          dir="ltr"
                          value={slide.titleEn}
                          onChange={(e) => updateSlide(index, { titleEn: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label>الوصف (عربي)</Label>
                        <Input
                          className="mt-1"
                          value={slide.subtitleAr || ""}
                          onChange={(e) => updateSlide(index, { subtitleAr: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label>الوصف (English)</Label>
                        <Input
                          className="mt-1"
                          dir="ltr"
                          value={slide.subtitleEn || ""}
                          onChange={(e) => updateSlide(index, { subtitleEn: e.target.value })}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminHeroSlidesPage;
