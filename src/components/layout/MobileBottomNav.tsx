import { Link, useLocation } from "react-router-dom";
import { Home, LayoutGrid, ClipboardList, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useServiceRequest } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";

const MobileBottomNav = () => {
  const location = useLocation();
  const { totalServices } = useServiceRequest();
  const { t } = useLanguage();

  const items = [
    { path: "/", icon: Home, label: t("الرئيسية", "Home") },
    { path: "/categories", icon: LayoutGrid, label: t("الخدمات", "Services") },
    { path: "/cart", icon: ClipboardList, label: t("طلباتي", "My Requests"), badge: totalServices },
    { path: "/profile", icon: User, label: t("حسابي", "Account") },
  ];

  if (
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/driver") ||
    location.pathname.startsWith("/technician") ||
    location.pathname.startsWith("/subcontractor")
  ) {
    return null;
  }

  return (
    <>
      <div className="h-16 md:hidden" aria-hidden />
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-around h-16">
          {items.map((item) => {
            const isActive =
              item.path === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-1 flex-1 h-full text-[11px] transition-colors",
                  isActive ? "text-primary font-bold" : "text-muted-foreground"
                )}
              >
                <div className="relative">
                  <Icon className={cn("h-6 w-6", isActive && "text-primary")} />
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2 bg-primary text-primary-foreground text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
                      {item.badge}
                    </span>
                  ) : null}
                </div>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default MobileBottomNav;
