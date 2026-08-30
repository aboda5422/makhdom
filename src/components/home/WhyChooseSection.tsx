import { BadgeCheck, Headset, ShieldCheck, Wallet } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { SectionHeading } from "@/components/home/SectionHeading";

const POINTS = [
  { icon: ShieldCheck, ar: "ضمان الخدمة", arDesc: "التزام بالجودة حتى اكتمال العمل", en: "Service guarantee", enDesc: "Quality until the job is done" },
  { icon: Headset, ar: "دعم مستمر", arDesc: "فريق جاهز للرد والمتابعة", en: "Ongoing support", enDesc: "A team ready to follow up" },
  { icon: Wallet, ar: "أسعار شفافة", arDesc: "تسعير واضح قبل التنفيذ", en: "Clear prices", enDesc: "Transparent pricing upfront" },
  { icon: BadgeCheck, ar: "جودة مضمونة", arDesc: "فنيون متخصصون ومعتمدون", en: "Guaranteed quality", enDesc: "Specialized, trusted technicians" },
] as const;

const WhyChooseSection = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <section className="mb-10">
      <SectionHeading
        align="center"
        title={isAr ? "لماذا تختار مخدوم؟" : "Why choose Makhdom?"}
      />
      <div className="grid grid-cols-2 gap-3">
        {POINTS.map((item) => (
          <div
            key={item.ar}
            className="rounded-2xl bg-white px-3 py-5 flex flex-col items-center text-center gap-2"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C9A227]/12 text-[#C9A227]">
              <item.icon className="h-5 w-5" />
            </span>
            <h3 className="font-heading font-bold text-sm text-[#0F2744]">{isAr ? item.ar : item.en}</h3>
            <p className="text-[11px] leading-relaxed text-[#0F2744]/55">{isAr ? item.arDesc : item.enDesc}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default WhyChooseSection;
