import { Link, useNavigate } from "react-router-dom";
import { Trash2, ClipboardList, Pencil, Wrench } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { useServiceRequest } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";

const CartPage = () => {
  const { items, removeService } = useServiceRequest();
  const { t, lang } = useLanguage();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-16 text-center">
          <Wrench className="h-16 w-16 mx-auto text-muted-foreground/40 mb-4" />
          <h2 className="font-heading text-2xl font-bold mb-2">
            {t("لا توجد طلبات", "No requests")}
          </h2>
          <p className="text-muted-foreground mb-6">
            {t("اختر الخدمات التي تحتاجها من القائمة", "Choose the services you need from the catalog")}
          </p>
          <Link to="/categories">
            <Button>{t("تصفح الخدمات", "Browse services")}</Button>
          </Link>
        </main>
        <div className="hidden md:block">
          <Footer />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-6 pb-24 md:pb-8 max-w-2xl">
        <h1 className="font-heading font-bold text-2xl mb-2">
          {t("طلبات الخدمة", "Service requests")} ({items.length})
        </h1>
        <p className="text-sm text-muted-foreground mb-6">
          {t("كل طلب مستقل ويُرسل على حدة", "Each request is submitted separately")}
        </p>

        <div className="space-y-4">
          {items.map(({ service }) => (
            <div key={service.id} className="bg-card rounded-xl border p-4 space-y-4">
              <div className="flex gap-4">
                <div className="w-16 h-16 rounded-xl shrink-0 overflow-hidden relative">
                  <img
                    src={service.image}
                    alt={lang === "ar" ? service.name : service.nameEn}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading font-semibold">
                    {lang === "ar" ? service.name : service.nameEn}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {t("سيتم تحديد السعر بعد المعاينة", "Price determined after inspection")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeService(service.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors self-start"
                  aria-label={t("حذف", "Remove")}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  className="flex-1 gap-2"
                  onClick={() => navigate(`/checkout?service=${service.id}`)}
                >
                  <ClipboardList className="h-4 w-4" />
                  {t("إكمال طلب الخدمة", "Complete service request")}
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => navigate(`/category/${service.id}`)}
                >
                  <Pencil className="h-4 w-4" />
                  {t("تعديل", "Edit")}
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <Button variant="outline" className="w-full" asChild>
            <Link to="/categories">{t("إضافة طلب آخر", "Add another request")}</Link>
          </Button>
        </div>
      </main>
      <div className="hidden md:block">
        <Footer />
      </div>
    </div>
  );
};

export default CartPage;
