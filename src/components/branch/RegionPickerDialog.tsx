import { useMemo, useState } from "react";
import { MapPin, Navigation, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useBranch } from "@/contexts/BranchContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { nearestRegion, SERVICE_REGIONS } from "@/lib/regions";

const RegionPickerDialog = () => {
  const { pickerOpen, setPickerOpen, selectBranch, selectedBranch, branches } = useBranch();
  const { t } = useLanguage();
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);

  const list = useMemo(() => (branches.length ? branches : SERVICE_REGIONS.map((r) => ({
    id: r.id,
    name: r.name,
    city: r.city,
    slug: r.slug,
    lat: r.lat,
    lng: r.lng,
  }))), [branches]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setLocError(t("المتصفح لا يدعم تحديد الموقع", "Geolocation is not supported"));
      return;
    }
    setLocating(true);
    setLocError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const hit = nearestRegion(pos.coords.latitude, pos.coords.longitude);
        if (hit) selectBranch(hit.slug);
        setLocating(false);
      },
      () => {
        setLocError(t("تعذر قراءة الموقع. اختر المنطقة يدوياً.", "Could not read location. Pick a region."));
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
      <DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 justify-center text-xl">
            <MapPin className="h-5 w-5 text-primary" />
            {t("اختر منطقتك", "Choose your region")}
          </DialogTitle>
          <DialogDescription className="text-center">
            {t(
              "ستظهر لك الشركات المنفّذة المسجّلة في المنطقة التي تختارها",
              "We'll show partner companies registered in your selected region"
            )}
          </DialogDescription>
        </DialogHeader>

        <Button
          type="button"
          variant="outline"
          className="w-full gap-2 border-primary/30"
          onClick={useMyLocation}
          disabled={locating}
        >
          <Navigation className="h-4 w-4 text-primary" />
          {locating
            ? t("جاري تحديد موقعك…", "Detecting location…")
            : t("استخدم موقعي الحالي", "Use my current location")}
        </Button>
        {locError && <p className="text-xs text-destructive text-center">{locError}</p>}

        <div className="grid gap-2 mt-1">
          {list.map((region) => {
            const active = selectedBranch?.slug === region.slug || selectedBranch?.id === region.id;
            return (
              <Button
                key={region.id}
                variant={active ? "default" : "outline"}
                className="h-auto py-3 px-4 justify-start gap-3 text-right"
                onClick={() => selectBranch(region.slug)}
              >
                <MapPin className="h-5 w-5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold">{region.name}</div>
                  <div className="text-xs opacity-70">{region.city}</div>
                </div>
                {active && <Check className="h-4 w-4 shrink-0" />}
              </Button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RegionPickerDialog;
