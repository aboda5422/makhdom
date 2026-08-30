import { Link } from "react-router-dom";
import { ArrowLeft, Shield, Clock, Star, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";
import { useLanguage } from "@/contexts/LanguageContext";
import { MakhdomLogo } from "@/components/brand/MakhdomLogo";

const HeroBanner = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const valueIcons = [Shield, Star, Clock];

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#0F2744]/8 bg-gradient-to-bl from-white via-[#FBF8F1] to-[#F0F3F7] mb-8 shadow-sm">
      {/* لمسات ذهبية وكحلية خفيفة */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-[#C9A227]/15 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-56 h-56 rounded-full bg-[#0F2744]/6 blur-3xl" />
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-l from-[#C9A227] via-[#E0C35A] to-transparent" />
      </div>

      <div className="relative p-6 md:p-10 flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="flex-1 space-y-4">
          <div className="inline-flex items-center gap-2 bg-[#0F2744]/5 border border-[#C9A227]/30 rounded-full px-3 py-1 text-sm text-[#0F2744]">
            <span className="w-2 h-2 rounded-full bg-[#C9A227] animate-pulse" />
            {isAr ? BRAND.locationsAr : BRAND.locationsEn}
          </div>

          <div className="md:hidden">
            <MakhdomLogo variant="full" />
          </div>

          <h1 className="font-heading font-bold text-3xl md:text-4xl leading-tight text-[#0F2744]">
            {isAr ? BRAND.fullNameAr : BRAND.fullNameEn}
          </h1>
          <p className="text-[#C9A227] font-semibold text-base md:text-lg max-w-lg">
            {isAr ? BRAND.taglineAr : BRAND.taglineEn}
          </p>
          <p className="text-[#0F2744]/70 text-sm max-w-md hidden md:block">
            {isAr ? BRAND.descriptionAr : BRAND.descriptionEn}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              asChild
              size="lg"
              className="bg-[#C9A227] hover:bg-[#A8841A] text-[#0F2744] font-bold shadow-md shadow-[#C9A227]/25"
            >
              <Link to="/categories">
                {isAr ? "اطلب خدمة الآن" : "Request a Service"}
                <ArrowLeft className="h-4 w-4 mr-2" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-[#0F2744]/20 text-[#0F2744] hover:bg-[#0F2744]/5 hover:text-[#0F2744]"
            >
              <a href={`tel:${BRAND.phoneTel}`}>
                <Phone className="h-4 w-4 ml-2 text-[#C9A227]" />
                {BRAND.phoneDisplay}
              </a>
            </Button>
          </div>
        </div>

        <div className="hidden md:grid grid-cols-1 gap-3 w-64 shrink-0">
          {BRAND.valueProps.map((prop, i) => {
            const Icon = valueIcons[i] || Shield;
            return (
              <div
                key={prop.ar}
                className="flex items-center gap-3 bg-white/80 border border-[#0F2744]/8 rounded-2xl px-4 py-3 shadow-sm"
              >
                <div className="w-9 h-9 rounded-xl bg-[#C9A227]/15 text-[#0F2744] flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4 text-[#C9A227]" />
                </div>
                <span className="text-sm font-semibold text-[#0F2744]">
                  {isAr ? prop.ar : prop.en}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
