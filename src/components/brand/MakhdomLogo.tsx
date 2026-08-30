import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

type MakhdomLogoProps = {
  variant?: "mark" | "full" | "light" | "admin";
  className?: string;
};

/** شعار مخدوم — بيت + مفتاح ربط + مفك + ترس (هوية العميل) */
function LogoIcon({ className, light = false }: { className?: string; light?: boolean }) {
  const navy = light ? "#F5F0E6" : "#0F2744";
  const gold = "#C9A227";
  const silver = light ? "#E8E4DC" : "#8B93A0";

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden>
      {/* Soft tile */}
      <rect width="64" height="64" rx="16" fill={light ? "rgba(255,255,255,0.12)" : "#F7F8FA"} />
      {/* House / roofs */}
      <path
        d="M14 30 L32 14 L50 30"
        stroke={gold}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M18 30 L32 18 L46 30 V48 H18 Z"
        stroke={navy}
        strokeWidth="2.4"
        strokeLinejoin="round"
        fill={light ? "rgba(255,255,255,0.06)" : "rgba(15,39,68,0.04)"}
      />
      {/* Door */}
      <path d="M28 48 V36 H36 V48" stroke={navy} strokeWidth="2" strokeLinejoin="round" fill="none" />
      {/* Wrench (navy / silver) */}
      <path
        d="M22 22c-2.2-2.2-2.2-5.8 0-8l1.4 1.4c-1.4 1.4-1.4 3.6 0 5l2.2 2.2 8.8-8.8c.8-.8 2-.8 2.8 0l1.4 1.4c.8.8.8 2 0 2.8L30.8 26.8c1.4 1.4 1.4 3.6 0 5L29.4 33.2c-2.2 2.2-5.8 2.2-8 0l.8-.8 6.2-6.2-6.4 6.4z"
        fill={silver}
        opacity="0.95"
      />
      {/* Screwdriver (gold) */}
      <path
        d="M40 20 L48 28"
        stroke={gold}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M48 28 L52 36"
        stroke={gold}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="39.5" cy="19.5" r="2.4" fill={gold} />
      {/* Gear */}
      <circle cx="46" cy="40" r="5" stroke={silver} strokeWidth="1.8" fill="none" />
      <circle cx="46" cy="40" r="2" fill={gold} />
      <path
        d="M46 33.5v2 M46 44.5v2 M39.5 40h2 M50.5 40h2 M41.2 35.2l1.4 1.4 M49.4 43.4l1.4 1.4 M49.4 36.6l1.4-1.4 M41.2 44.8l1.4-1.4"
        stroke={silver}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MakhdomLogo({ variant = "full", className }: MakhdomLogoProps) {
  if (variant === "mark") {
    return <LogoIcon className={cn("h-11 w-11 shrink-0", className)} />;
  }

  const light = variant === "light" || variant === "admin";

  return (
    <div className={cn("flex items-center gap-2.5 min-w-0", className)}>
      <LogoIcon className="h-11 w-11 shrink-0" light={light} />
      <div className="min-w-0 text-right leading-tight">
        <div
          className={cn(
            "font-heading font-extrabold text-lg truncate tracking-tight",
            light ? "text-white" : "text-[#0F2744]"
          )}
        >
          {BRAND.nameAr}
        </div>
        <div
          className={cn(
            "text-[11px] font-semibold truncate flex items-center justify-end gap-1.5",
            light ? "text-[#E0C35A]" : "text-[#C9A227]"
          )}
        >
          <span className={cn("h-px w-3", light ? "bg-[#E0C35A]/70" : "bg-[#C9A227]/70")} />
          صيانة عامة
          <span className={cn("h-px w-3", light ? "bg-[#E0C35A]/70" : "bg-[#C9A227]/70")} />
        </div>
      </div>
    </div>
  );
}

export default MakhdomLogo;
