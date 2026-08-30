import type { LucideIcon } from "lucide-react";
import { Shield, Star, Clock, Truck, Users, Wrench } from "lucide-react";

export type HeroSlide = {
  id: string;
  image: string;
  icon: LucideIcon;
  titleAr: string;
  titleEn: string;
  subtitleAr?: string;
  subtitleEn?: string;
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "van",
    image: "/hero/hero-van.png?v=2",
    icon: Truck,
    titleAr: "نصلك أينما كنت",
    titleEn: "We come to you",
    subtitleAr: "فريقنا في الطريق إلى منزلك",
    subtitleEn: "Our team is on the way to your home",
  },
  {
    id: "technician",
    image: "/hero/hero-technician.png?v=2",
    icon: Shield,
    titleAr: "فنيون متخصصون",
    titleEn: "Specialized technicians",
    subtitleAr: "خبرة وثقة عند باب منزلك",
    subtitleEn: "Expertise you can trust at your door",
  },
  {
    id: "team",
    image: "/hero/hero-team.png?v=2",
    icon: Users,
    titleAr: "فريق كامل جاهز",
    titleEn: "A ready full team",
    subtitleAr: "مجموعة فنيين ومعدات متكاملة",
    subtitleEn: "Technicians and equipment, all in one",
  },
  {
    id: "service",
    image: "/hero/hero-service.png?v=2",
    icon: Wrench,
    titleAr: "جودة عالية وضمان",
    titleEn: "High quality & guarantee",
    subtitleAr: "إنجاز احترافي لكل خدمة",
    subtitleEn: "Professional work on every service",
  },
];
