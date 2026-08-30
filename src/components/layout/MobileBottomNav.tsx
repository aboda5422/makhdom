import { Link, useLocation, useSearchParams } from "react-router-dom";
import { ClipboardList, Home, LayoutGrid, Plus, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { useServiceRequest } from "@/contexts/CartContext";
import { QuickServiceSheet } from "@/components/service/QuickServiceSheet";

const MobileBottomNav = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { t } = useLanguage();
  const { quickServiceOpen, setQuickServiceOpen } = useServiceRequest();

  if (
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/driver") ||
    location.pathname.startsWith("/technician") ||
    location.pathname.startsWith("/subcontractor")
  ) {
    return null;
  }

  const onHome = location.pathname === "/" && !quickServiceOpen;
  const onServices =
    (location.pathname.startsWith("/categor") || location.pathname.startsWith("/category")) &&
    !quickServiceOpen;
  const onOrders = location.pathname.startsWith("/profile") && searchParams.get("tab") === "orders" && !quickServiceOpen;
  const onAccount = location.pathname.startsWith("/profile") && searchParams.get("tab") !== "orders" && !quickServiceOpen;

  const itemClass = (active: boolean) =>
    cn(
      "relative flex flex-col items-center justify-end gap-1 h-full pb-2 text-[10.5px] leading-none transition-colors",
      active ? "text-[#C9A227] font-bold" : "text-[#0F2744]/70 font-medium",
    );

  return (
    <>
      <div className="h-[76px] md:hidden" aria-hidden />
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 overflow-visible">
        <div className="relative overflow-visible bg-white shadow-[0_-8px_24px_rgba(15,39,68,0.08)] pb-[env(safe-area-inset-bottom)]">
          <div className="grid grid-cols-5 h-16 overflow-visible">
            <Link to="/" className={itemClass(onHome)}>
              <Home className="h-[22px] w-[22px]" />
              <span>{t("الرئيسية", "Home")}</span>
            </Link>
            <Link to="/categories" className={itemClass(onServices)}>
              <LayoutGrid className="h-[22px] w-[22px]" />
              <span>{t("الخدمات", "Services")}</span>
            </Link>
            <button
              type="button"
              onClick={() => setQuickServiceOpen(true)}
              className={itemClass(quickServiceOpen)}
              aria-label={t("طلب خدمة", "Request a service")}
            >
              <span
                className={cn(
                  "flex h-12 w-12 -mt-3 shrink-0 items-center justify-center rounded-full bg-[#C9A227] text-white",
                  "shadow-[0_4px_12px_rgba(201,162,39,0.35)]",
                  "hover:bg-[#A8841A] active:scale-95 transition-transform",
                  quickServiceOpen && "ring-2 ring-[#C9A227]/30",
                )}
              >
                <Plus className="h-6 w-6" strokeWidth={2.75} />
              </span>
              <span>{t("طلب خدمة", "Request")}</span>
            </button>
            <Link to="/profile?tab=orders" className={itemClass(onOrders)}>
              <ClipboardList className="h-[22px] w-[22px]" />
              <span>{t("طلباتي", "Orders")}</span>
            </Link>
            <Link to="/profile" className={itemClass(onAccount)}>
              <User className="h-[22px] w-[22px]" />
              <span>{t("حسابي", "Account")}</span>
            </Link>
          </div>
        </div>
      </nav>
      <QuickServiceSheet open={quickServiceOpen} onOpenChange={setQuickServiceOpen} />
    </>
  );
};

export default MobileBottomNav;
