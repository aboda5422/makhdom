import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { HERO_SLIDES } from "@/data/hero-slides";

type HeroShowcaseCarouselProps = {
  isAr: boolean;
  className?: string;
  flush?: boolean;
};

const AUTOPLAY_MS = 5000;

const HeroShowcaseCarousel = ({ isAr, className, flush }: HeroShowcaseCarouselProps) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    direction: "ltr",
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!emblaApi) return;
    const reInit = () => emblaApi.reInit();
    window.addEventListener("resize", reInit);
    return () => window.removeEventListener("resize", reInit);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi || isPaused) return;
    const timer = window.setInterval(() => emblaApi.scrollNext(), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [emblaApi, isPaused]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index: number) => emblaApi?.scrollTo(index), [emblaApi]);

  return (
    <div
      className={cn("relative w-full shrink-0 group flex flex-col md:h-full min-w-0", className)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div
        ref={emblaRef}
        className={cn(
          "overflow-hidden w-full flex-1 md:h-full",
          flush
            ? "rounded-none shadow-none ring-0 md:rounded-e-2xl md:rounded-s-none md:shadow-lg md:shadow-[#0F2744]/10 md:ring-1 md:ring-[#0F2744]/10"
            : "rounded-2xl shadow-lg shadow-[#0F2744]/10 ring-1 ring-[#0F2744]/10",
        )}
        dir="ltr"
      >
        <div className="flex">
          {HERO_SLIDES.map((slide, index) => {
            const Icon = slide.icon;
            const isActive = index === selectedIndex;

            return (
              <div key={slide.id} className="min-w-0 shrink-0 grow-0 basis-full">
                <div className="relative w-full aspect-[16/9] md:aspect-auto md:h-full md:min-h-[240px] overflow-hidden bg-[#0F2744]">
                  <img
                    src={slide.image}
                    alt={isAr ? slide.titleAr : slide.titleEn}
                    className={cn(
                      "absolute inset-0 h-full w-full object-cover object-center transition-transform duration-[5000ms] ease-out",
                      isActive ? "scale-105" : "scale-100",
                    )}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F2744]/92 via-[#0F2744]/30 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-4 text-white" dir={isAr ? "rtl" : "ltr"}>
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C9A227]/90 text-[#0F2744] shadow-md">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 space-y-0.5 text-start">
                        <p className="font-heading text-sm font-bold leading-snug">
                          {isAr ? slide.titleAr : slide.titleEn}
                        </p>
                        {(slide.subtitleAr || slide.subtitleEn) && (
                          <p className="text-[11px] leading-snug text-white/85">
                            {isAr ? slide.subtitleAr : slide.subtitleEn}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={scrollPrev}
        aria-label={isAr ? "الشريحة السابقة" : "Previous slide"}
        className="absolute top-[calc(50%-12px)] -translate-y-1/2 start-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#0F2744] opacity-100 md:opacity-0 shadow-md transition-opacity md:group-hover:opacity-100 hover:bg-white"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={scrollNext}
        aria-label={isAr ? "الشريحة التالية" : "Next slide"}
        className="absolute top-[calc(50%-12px)] -translate-y-1/2 end-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#0F2744] opacity-100 md:opacity-0 shadow-md transition-opacity md:group-hover:opacity-100 hover:bg-white"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      <div className={cn("mt-3 flex items-center justify-center gap-1.5", flush && "max-md:mt-2")}>
        {HERO_SLIDES.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            aria-label={isAr ? `انتقل إلى ${slide.titleAr}` : `Go to ${slide.titleEn}`}
            onClick={() => scrollTo(index)}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              index === selectedIndex ? "w-6 bg-[#C9A227]" : "w-1.5 bg-[#0F2744]/20 hover:bg-[#0F2744]/35",
            )}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroShowcaseCarousel;
