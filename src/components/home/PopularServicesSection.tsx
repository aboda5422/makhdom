import { Link } from "react-router-dom";
import { categories } from "@/data/store-data";
import { useLanguage } from "@/contexts/LanguageContext";
import { SectionHeading } from "@/components/home/SectionHeading";

const PopularServicesSection = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const popular = categories.filter((c) => c.section === "popular");

  if (!popular.length) return null;

  return (
    <section className="mb-8">
      <SectionHeading
        title={isAr ? "الخدمات الأكثر طلباً" : "Most requested services"}
        action={
          <Link to="/categories" className="text-sm font-semibold text-[#C9A227] hover:underline shrink-0">
            {isAr ? "عرض الكل" : "View all"}
          </Link>
        }
      />
      <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {popular.map((cat) => (
          <Link
            key={cat.id}
            to={`/category/${cat.id}`}
            aria-label={isAr ? cat.name : cat.nameEn}
            className="snap-start shrink-0 w-[168px] sm:w-[190px] rounded-2xl overflow-hidden bg-[#F4F6F8] hover:-translate-y-0.5 transition-all"
          >
            <div className="aspect-square overflow-hidden bg-[#F4F6F8]">
              <img
                src={cat.image}
                alt={isAr ? cat.name : cat.nameEn}
                className="h-full w-full object-cover object-top"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/placeholder.png";
                }}
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default PopularServicesSection;
