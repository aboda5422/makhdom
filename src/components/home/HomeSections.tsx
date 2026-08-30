import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { categories, categorySections as staticSections } from "@/data/store-data";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCategorySections } from "@/hooks/useCategories";
import { cn } from "@/lib/utils";

const CategoryTile = ({
  to,
  name,
  image,
  icon,
}: {
  to: string;
  name: string;
  image: string;
  icon: string;
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35 }}
    >
      <Link
        to={to}
        className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-2xl"
      >
        <div
          className={cn(
            "aspect-square rounded-2xl overflow-hidden relative",
            "bg-[#f6f7f9] border border-black/[0.04]",
            "transition-all duration-300 ease-out",
            "group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-[#C9A227]/20",
            "group-active:scale-[0.98]"
          )}
        >
          {!imgFailed ? (
            <img
              src={image}
              alt={name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              loading="lazy"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 bg-gradient-to-b from-[#FBF8F1] to-white">
              <span className="text-4xl">{icon}</span>
              <p className="text-[11px] sm:text-xs font-bold text-center leading-tight line-clamp-2 text-foreground">
                {name}
              </p>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
};

const HomeSections = () => {
  const { lang } = useLanguage();
  const { data: dbSections } = useCategorySections();
  const sections = dbSections?.length ? dbSections : staticSections;

  return (
    <div className="space-y-10">
      {sections.map((section) => {
        const sectionCats = categories.filter((c) => c.section === section.id);
        if (!sectionCats.length) return null;

        return (
          <section key={section.id}>
            <div className="flex items-center justify-between mb-5 gap-3">
              <h2 className="font-heading font-bold text-2xl md:text-3xl text-right">
                {lang === "ar" ? section.title : section.titleEn}
              </h2>
              <Link
                to="/categories"
                className="text-xs sm:text-sm text-primary font-semibold hover:underline shrink-0"
              >
                {lang === "ar" ? "عرض الكل" : "View all"}
              </Link>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
              {sectionCats.map((cat) => (
                <CategoryTile
                  key={cat.id}
                  to={`/category/${cat.id}`}
                  name={lang === "ar" ? cat.name : cat.nameEn}
                  image={cat.image}
                  icon={cat.icon}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default HomeSections;
