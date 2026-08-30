import { useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ChevronLeft, CheckCircle, ClipboardList } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { categories, categorySections } from "@/data/store-data";
import { useLanguage } from "@/contexts/LanguageContext";
import { useServiceRequest } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";

const CategoryPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const { addService, hasService } = useServiceRequest();
  const { toast } = useToast();

  const service = categories.find((c) => c.id === id);
  const section = categorySections.find((s) => s.id === service?.section);

  const relatedServices = useMemo(
    () => categories.filter((c) => c.section === service?.section && c.id !== id).slice(0, 8),
    [service?.section, id]
  );

  if (!service) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-12 text-center">
          <h2 className="font-heading text-xl font-bold mb-2">
            {t("الخدمة غير موجودة", "Service not found")}
          </h2>
          <Link to="/categories" className="text-primary text-sm hover:underline">
            {t("عرض جميع الخدمات", "Browse all services")}
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const name = lang === "ar" ? service.name : service.nameEn;
  const inRequest = hasService(service.id);

  const handleRequest = () => {
    addService(service);
    toast({
      title: t("تمت الإضافة", "Added"),
      description: t("يمكنك إضافة خدمات أخرى أو إكمال الطلب", "Add more services or complete your request"),
    });
    navigate("/cart");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-6 pb-24 md:pb-8">
        <Link
          to="/categories"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-4"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("جميع الخدمات", "All services")}
        </Link>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div className="relative aspect-[4/3] md:aspect-square rounded-3xl overflow-hidden shadow-lg group bg-[#f6f7f9] border border-black/[0.04]">
            <img
              src={service.image}
              alt={name}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>

          <div className="space-y-5">
            {section && (
              <p className="text-sm text-primary font-medium">
                {lang === "ar" ? section.title : section.titleEn}
              </p>
            )}
            <h1 className="font-heading font-bold text-3xl">{name}</h1>
            <p className="text-muted-foreground leading-relaxed">
              {t(
                "اطلب فنيّاً متخصصاً لهذه الخدمة. سيتم معاينة الموقع وإرسال عرض سعر قبل بدء التنفيذ.",
                "Request a specialist for this service. We'll inspect the site and send a quote before work begins."
              )}
            </p>

            <ul className="space-y-2 text-sm">
              {[ 
                t("معاينة ميدانية وتحديد الاحتياج", "On-site inspection"),
                t("عرض سعر واضح قبل التنفيذ", "Clear quote before work"),
                t("تتبّع الفني حتى إتمام الخدمة", "Track technician until completion"),
              ].map((line) => (
                <li key={line} className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                  {line}
                </li>
              ))}
            </ul>

            <Button size="lg" className="w-full md:w-auto gap-2" onClick={handleRequest}>
              <ClipboardList className="h-5 w-5" />
              {inRequest ? t("عرض طلبي", "View my request") : t("اطلب هذه الخدمة", "Request this service")}
            </Button>
          </div>
        </div>

        {relatedServices.length > 0 && (
          <section className="mt-12">
            <h2 className="font-heading font-bold text-lg mb-4">
              {t("خدمات ذات صلة", "Related services")}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {relatedServices.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.id}`}
                  className="group block aspect-square rounded-2xl overflow-hidden bg-[#f6f7f9] border border-black/[0.04] hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
                >
                  <img
                    src={cat.image}
                    alt={lang === "ar" ? cat.name : cat.nameEn}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    loading="lazy"
                  />
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <div className="hidden md:block">
        <Footer />
      </div>
    </div>
  );
};

export default CategoryPage;
