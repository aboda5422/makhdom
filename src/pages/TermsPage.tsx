import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { BRAND } from "@/lib/brand";
import { FileText } from "lucide-react";

const TermsPage = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Header />
      <main className="container max-w-3xl py-8 pb-24">
        <div className="flex items-center gap-3 mb-6">
          <FileText className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">{t("الشروط والأحكام", "Terms & Conditions")}</h1>
        </div>

        <div className="bg-card rounded-xl border p-6 space-y-6 text-sm leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold mb-2">{t("مقدمة", "Introduction")}</h2>
            <p>{t(
              `مرحباً بكم في ${BRAND.fullNameAr}. باستخدامكم لمنصتنا فإنكم توافقون على الالتزام بهذه الشروط والأحكام.`,
              `Welcome to ${BRAND.fullNameEn}. By using our platform, you agree to these terms and conditions.`
            )}</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-2">{t("بيانات المنصة", "Platform Information")}</h2>
            <ul className="list-disc pr-6 space-y-1">
              <li>{t(`الاسم التجاري: ${BRAND.fullNameAr}`, `Trade name: ${BRAND.fullNameEn}`)}</li>
              <li>{t(`التغطية: ${BRAND.locationsAr}`, `Coverage: ${BRAND.locationsEn}`)}</li>
              <li>{t(`للتواصل: ${BRAND.phoneDisplay}`, `Contact: ${BRAND.phoneDisplay}`)}</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-2">{t("طلبات الخدمة", "Service Requests")}</h2>
            <ul className="list-disc pr-6 space-y-1">
              <li>{t("يتم تأكيد الطلب بعد قبول المقاول الباطن وتعيين الفني", "Requests are confirmed after subcontractor acceptance and technician assignment")}</li>
              <li>{t("الفاتورة الأولية تتطلب موافقة العميل قبل بدء التنفيذ", "Initial invoice requires customer approval before work begins")}</li>
              <li>{t("الأسعار المعروضة قابلة للتحديث بعد المعاينة الميدانية", "Quoted prices may be updated after on-site inspection")}</li>
              <li>{t("يمكن الدفع إلكترونياً أو للفني حسب ما يتوفر في الطلب", "Payment may be online or to the technician as available for the order")}</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-2">{t("الضمان والإلغاء", "Warranty & Cancellation")}</h2>
            <ul className="list-disc pr-6 space-y-1">
              <li>{t("يمكن إلغاء الطلب قبل بدء التنفيذ", "Orders can be cancelled before work starts")}</li>
              <li>{t("الضمان على الخدمة يحدده المقاول المنفّذ وفق اتفاق المنصة", "Service warranty is defined by the executing contractor per platform agreement")}</li>
              <li>{t("للشكاوى استخدم صفحة الشكاوى أو تواصل معنا مباشرة", "For complaints use the complaints page or contact us directly")}</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-2">{t("حقوق الملكية الفكرية", "Intellectual Property")}</h2>
            <p>{t(
              `جميع المحتويات والشعارات والتصاميم في ${BRAND.nameAr} محمية ولا يجوز استخدامها دون إذن.`,
              `All content, logos, and designs on ${BRAND.nameEn} are protected and may not be used without permission.`
            )}</p>
          </section>

          <section className="border-t pt-4">
            <p className="text-muted-foreground text-xs">
              {t("آخر تحديث: أغسطس 2026", "Last updated: August 2026")} • {BRAND.fullNameAr}
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TermsPage;
