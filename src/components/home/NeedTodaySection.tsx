import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { DoorOpen, Droplets, Paintbrush, Snowflake, WashingMachine, Zap } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { SectionHeading } from "@/components/home/SectionHeading";
import { cn } from "@/lib/utils";

const SHORTCUTS = [
  { id: "electrical-works", labelAr: "كهرباء", labelEn: "Electrical", icon: Zap, tone: "bg-amber-50 text-amber-600" },
  { id: "plumbing-piping", labelAr: "سباكة", labelEn: "Plumbing", icon: Droplets, tone: "bg-sky-50 text-sky-600" },
  { id: "ac-install", labelAr: "تكييف", labelEn: "AC", icon: Snowflake, tone: "bg-cyan-50 text-cyan-600" },
  { id: "painting-decor", labelAr: "دهانات", labelEn: "Painting", icon: Paintbrush, tone: "bg-emerald-50 text-emerald-600" },
  { id: "carpentry-doors", labelAr: "نجارة وأبواب", labelEn: "Carpentry", icon: DoorOpen, tone: "bg-orange-50 text-orange-700" },
  { id: "home-appliances", labelAr: "الأجهزة المنزلية", labelEn: "Appliances", icon: WashingMachine, tone: "bg-violet-50 text-violet-600" },
] as const;

function scrollOffset(el: HTMLElement) {
  return Math.abs(el.scrollLeft);
}

const NeedTodaySection = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(1);

  const syncDots = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    const count = max < 8 ? 1 : Math.max(2, Math.ceil((max + 1) / el.clientWidth) + 1);
    const current = max < 8 ? 0 : Math.min(count - 1, Math.round(scrollOffset(el) / (max / (count - 1))));
    setPageCount(count);
    setPage(current);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    syncDots();
    const ro = new ResizeObserver(syncDots);
    ro.observe(el);
    el.addEventListener("scroll", syncDots, { passive: true });
    window.addEventListener("resize", syncDots);
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", syncDots);
      window.removeEventListener("resize", syncDots);
    };
  }, [syncDots, isAr]);

  const goToPage = (index: number) => {
    const el = scrollerRef.current;
    if (!el || pageCount < 2) return;
    const max = el.scrollWidth - el.clientWidth;
    const rtl = getComputedStyle(el).direction === "rtl";
    const progress = Math.min(1, Math.max(0, index / (pageCount - 1)));
    const distance = max * progress;
    el.scrollTo({ left: rtl ? -distance : distance, behavior: "smooth" });
    el.scrollLeft = rtl ? -distance : distance;
  };

  return (
    <section className="mb-8">
      <SectionHeading title={isAr ? "ماذا تحتاج اليوم؟" : "What do you need today?"} />
      <div
        ref={scrollerRef}
        data-need-today-slider
        data-no-swipe
        className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1 snap-x snap-proximity cursor-grab active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {SHORTCUTS.map((item) => (
          <Link
            key={item.id}
            to={`/category/${item.id}`}
            className="snap-start shrink-0 w-[30%] sm:w-[22%] md:w-[16.5%] lg:w-[14%] rounded-2xl bg-white border border-[#0F2744]/[0.05] shadow-[0_4px_16px_rgba(15,39,68,0.04)] px-2 py-3 flex flex-col items-center gap-2 hover:-translate-y-0.5 hover:shadow-md transition-all"
          >
            <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${item.tone}`}>
              <item.icon className="h-5 w-5" />
            </span>
            <span className="text-[11px] font-semibold text-[#0F2744] text-center leading-tight line-clamp-2">
              {isAr ? item.labelAr : item.labelEn}
            </span>
          </Link>
        ))}
      </div>

      {pageCount > 1 && (
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {Array.from({ length: pageCount }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={isAr ? `الشريحة ${index + 1}` : `Slide ${index + 1}`}
              aria-current={index === page ? true : undefined}
              onClick={() => goToPage(index)}
              className="flex items-center justify-center p-1.5"
            >
              <span
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  index === page ? "w-6 bg-[#C9A227]" : "w-1.5 bg-[#0F2744]/20",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export default NeedTodaySection;
