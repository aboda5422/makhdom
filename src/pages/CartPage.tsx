import { Link } from "react-router-dom";
import { Trash2, ClipboardList, ArrowLeft, Wrench } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { useServiceRequest } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";

const CartPage = () => {
  const { items, removeService, clearRequest } = useServiceRequest();
  const { t, lang } = useLanguage();

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-16 text-center">
          <Wrench className="h-16 w-16 mx-auto text-muted-foreground/40 mb-4" />
          <h2 className="font-heading text-2xl font-bold mb-2">
            {t("لا توجد خدمات في طلبك", "No services in your request")}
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
      <main className="flex-1 container py-6 pb-24 md:pb-8">
        <h1 className="font-heading font-bold text-2xl mb-6">
          {t("طلب الخدمة", "Service request")} ({items.length})
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {items.map(({ service }) => (
              <div key={service.id} className="flex gap-4 bg-card rounded-xl border p-4 overflow-hidden">
                <div className="w-16 h-16 rounded-xl shrink-0 overflow-hidden relative">
                  <img src={service.image} alt={lang === "ar" ? service.name : service.nameEn} className="w-full h-full object-cover" />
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
                  onClick={() => removeService(service.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors self-start"
                  aria-label={t("حذف", "Remove")}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="bg-card rounded-xl border p-6 h-fit sticky top-32 space-y-4">
            <h3 className="font-heading font-bold text-lg">{t("ملخص الطلب", "Request summary")}</h3>
            <p className="text-sm text-muted-foreground">
              {t(
                "بعد إرسال الطلب سيتم تعيين أقرب مقاول باطن. يصل الفني للمعاينة ثم يُرسل عرض السعر للموافقة.",
                "After submitting, the nearest subcontractor will be assigned. A technician visits for inspection, then you approve the quote."
              )}
            </p>
            <div className="flex flex-col gap-2">
              <Button asChild className="w-full gap-2">
                <Link to="/checkout">
                  <ClipboardList className="h-4 w-4" />
                  {t("إكمال طلب الخدمة", "Complete service request")}
                  <ArrowLeft className="h-4 w-4 mr-auto" />
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full">
                <Link to="/categories">{t("إضافة خدمة أخرى", "Add another service")}</Link>
              </Button>
              <Button variant="ghost" className="text-destructive" onClick={clearRequest}>
                {t("إفراغ الطلب", "Clear request")}
              </Button>
            </div>
          </div>
        </div>
      </main>
      <div className="hidden md:block">
        <Footer />
      </div>
    </div>
  );
};

export default CartPage;
