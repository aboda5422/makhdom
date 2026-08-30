import type { LucideIcon } from "lucide-react";
import { Shield, Star, Clock, Truck, Users, Wrench } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { isSharedSanamDatabase } from "@/lib/legacy-isolation";

export const HERO_ICONS = {
  truck: Truck,
  shield: Shield,
  users: Users,
  wrench: Wrench,
  star: Star,
  clock: Clock,
} as const;

export type HeroIconKey = keyof typeof HERO_ICONS;

export type HeroSlideRecord = {
  id: string;
  image: string;
  icon: HeroIconKey;
  titleAr: string;
  titleEn: string;
  subtitleAr?: string;
  subtitleEn?: string;
};

export const HERO_SLIDES_SETTING_KEY = "hero_slides";

export const DEFAULT_HERO_SLIDES: HeroSlideRecord[] = [
  {
    id: "van",
    image: "/hero/hero-van.png?v=2",
    icon: "truck",
    titleAr: "نصلك أينما كنت",
    titleEn: "We come to you",
    subtitleAr: "فريقنا في الطريق إلى منزلك",
    subtitleEn: "Our team is on the way to your home",
  },
  {
    id: "technician",
    image: "/hero/hero-technician.png?v=2",
    icon: "shield",
    titleAr: "فنيون متخصصون",
    titleEn: "Specialized technicians",
    subtitleAr: "خبرة وثقة عند باب منزلك",
    subtitleEn: "Expertise you can trust at your door",
  },
  {
    id: "team",
    image: "/hero/hero-team.png?v=2",
    icon: "users",
    titleAr: "فريق كامل جاهز",
    titleEn: "A ready full team",
    subtitleAr: "مجموعة فنيين ومعدات متكاملة",
    subtitleEn: "Technicians and equipment, all in one",
  },
  {
    id: "service",
    image: "/hero/hero-service.png?v=2",
    icon: "wrench",
    titleAr: "جودة عالية وضمان",
    titleEn: "High quality & guarantee",
    subtitleAr: "إنجاز احترافي لكل خدمة",
    subtitleEn: "Professional work on every service",
  },
];

/** @deprecated use DEFAULT_HERO_SLIDES + heroIcon() */
export const HERO_SLIDES = DEFAULT_HERO_SLIDES;

export function heroIcon(key: string | undefined): LucideIcon {
  if (key && key in HERO_ICONS) return HERO_ICONS[key as HeroIconKey];
  return Shield;
}

export function normalizeHeroSlides(value: unknown): HeroSlideRecord[] {
  if (!Array.isArray(value) || value.length === 0) return DEFAULT_HERO_SLIDES;
  return value
    .filter((s): s is Record<string, unknown> => !!s && typeof s === "object")
    .filter((s) => typeof s.image === "string" && s.image.trim())
    .map((s, i) => {
      const icon = typeof s.icon === "string" && s.icon in HERO_ICONS ? (s.icon as HeroIconKey) : "shield";
      return {
        id: String(s.id || `slide-${i + 1}`),
        image: String(s.image),
        icon,
        titleAr: String(s.titleAr || ""),
        titleEn: String(s.titleEn || ""),
        subtitleAr: s.subtitleAr ? String(s.subtitleAr) : "",
        subtitleEn: s.subtitleEn ? String(s.subtitleEn) : "",
      };
    });
}

export function useHeroSlides() {
  return useQuery({
    queryKey: ["store-settings", HERO_SLIDES_SETTING_KEY],
    queryFn: async () => {
      if (isSharedSanamDatabase()) return DEFAULT_HERO_SLIDES;
      const { data, error } = await supabase
        .from("store_settings")
        .select("value")
        .eq("key", HERO_SLIDES_SETTING_KEY)
        .maybeSingle();
      if (error) throw error;
      return normalizeHeroSlides(data?.value);
    },
    staleTime: 60_000,
  });
}
