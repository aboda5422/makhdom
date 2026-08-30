import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

type MakhdomLogoProps = {
  /**
   * mark  — أيقونة مختصرة (موبايل)
   * full  — مستطيل غامق للخلفيات الفاتحة
   * light — مستطيل فاتح للخلفيات الغامقة (فوتر / أدمن غامق)
   * admin — نفس light
   */
  variant?: "mark" | "full" | "light" | "admin";
  className?: string;
};

const LOGO = {
  mark: "/brand/makhdom-logo-mark.png?v=3",
  dark: "/brand/makhdom-logo-dark.png?v=2",
  light: "/brand/makhdom-logo-light.png?v=3",
} as const;

export function MakhdomLogo({ variant = "full", className }: MakhdomLogoProps) {
  if (variant === "mark") {
    return (
      <img
        src={LOGO.mark}
        alt={BRAND.nameAr}
        className={cn("h-12 w-auto max-w-[72px] object-contain object-center shrink-0", className)}
        loading="eager"
        decoding="async"
      />
    );
  }

  const isLight = variant === "light" || variant === "admin";

  return (
    <img
      src={isLight ? LOGO.light : LOGO.dark}
      alt={BRAND.fullNameAr}
      className={cn(
        "w-auto object-contain shrink-0",
        isLight ? "h-[60px] object-center" : "h-11 object-right",
        className
      )}
      loading="eager"
      decoding="async"
    />
  );
}

export default MakhdomLogo;
