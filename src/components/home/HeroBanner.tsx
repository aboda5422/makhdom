import { Link } from "react-router-dom";
import { ArrowLeft, Clock, Shield, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useServiceRequest } from "@/contexts/CartContext";

const TRUST = [
  { icon: Shield, ar: "فنيون موثوقون", en: "Trusted technicians" },
  { icon: Star, ar: "أسعار واضحة", en: "Clear prices" },
  { icon: Clock, ar: "خدمة سريعة في موقعك", en: "Fast on-site service" },
] as const;

const HeroBanner = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const { setQuickServiceOpen } = useServiceRequest();

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-[#0F2744]/[0.06] bg-gradient-to-bl from-white via-[#FBF8F1] to-[#EEF2F6] mb-7 shadow-[0_8px_30px_rgba(15,39,68,0.04)]">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-16 -start-10 w-40 h-40 rounded-full bg-[#C9A227]/12 blur-3xl" />
        <div className="absolute bottom-0 end-0 w-48 h-48 rounded-full bg-[#0F2744]/5 blur-3xl" />
      </div>

      <div className="relative flex flex-col md:grid md:grid-cols-[minmax(0,1.25fr)_minmax(240px,0.75fr)] md:items-stretch md:min-h-[300px]">
        <div className="relative z-[1] order-2 flex flex-col justify-center gap-3 px-5 pt-3 pb-5 md:order-1 md:px-10 md:py-8">
          <h1 className="font-heading font-bold text-[22px] leading-[1.35] md:text-4xl md:leading-tight text-[#0F2744]">
            {isAr ? (
              <>
                كل خدمة تحتاجها في{" "}
                <span className="text-[#C9A227]">مكان واحد</span>
              </>
            ) : (
              <>
                Every service you need in{" "}
                <span className="text-[#C9A227]">one place</span>
              </>
            )}
          </h1>
          <p className="text-[#0F2744]/65 text-[13px] leading-relaxed md:text-base md:max-w-md">
            {isAr
              ? "كهرباء، سباكة، تكييف وصيانة منزلية بفنيين موثوقين"
              : "Electrical, plumbing, AC and home maintenance with trusted technicians"}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <Button
              type="button"
              className="h-10 rounded-full px-5 bg-[#C9A227] hover:bg-[#A8841A] text-[#0F2744] font-bold shadow-md shadow-[#C9A227]/25"
              onClick={() => setQuickServiceOpen(true)}
            >
              {isAr ? "اطلب خدمة الآن" : "Request a service"}
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button
              asChild
              variant="outline"
              className="hidden md:inline-flex h-10 rounded-full border-[#0F2744]/15 text-[#0F2744] hover:bg-[#0F2744]/5 hover:text-[#0F2744]"
            >
              <Link to="/subcontractor/register">
                {isAr ? "انضم كشركة منفّذة" : "Join as a partner"}
              </Link>
            </Button>
          </div>

          <ul className="mt-1 flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:gap-x-4">
            {TRUST.map((item) => (
              <li key={item.ar} className="flex items-center gap-2 text-[12px] md:text-sm text-[#0F2744]/70">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C9A227]/12 text-[#C9A227]">
                  <item.icon className="h-3 w-3" />
                </span>
                {isAr ? item.ar : item.en}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative order-1 h-[200px] md:order-2 md:h-auto md:min-h-[300px]">
          <img
            src="/hero/hero-team.png"
            alt={isAr ? "فريق فنيي مخدوم" : "Makhdom technicians"}
            className="absolute inset-0 h-full w-full object-cover object-[center_22%] pointer-events-none select-none"
            draggable={false}
          />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#FBF8F1] to-transparent md:hidden" />
          <div className="hidden md:block absolute inset-y-0 start-0 w-24 bg-gradient-to-r rtl:bg-gradient-to-l from-[#FBF8F1] via-[#FBF8F1]/70 to-transparent" />
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
