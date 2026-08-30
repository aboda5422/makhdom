import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  title: string;
  action?: ReactNode;
  className?: string;
  align?: "start" | "center";
};

export function SectionHeading({ title, action, className, align = "start" }: SectionHeadingProps) {
  if (align === "center") {
    return (
      <h2 className={cn("font-heading font-bold text-lg text-[#0F2744] text-center mb-4", className)}>
        {title}
      </h2>
    );
  }

  return (
    <div className={cn("flex items-center justify-between gap-3 mb-4", className)}>
      <h2 className="font-heading font-bold text-[17px] md:text-xl text-[#0F2744] flex items-center gap-2 min-w-0">
        <span className="w-[3px] h-5 rounded-full bg-[#C9A227] shrink-0" />
        <span className="truncate">{title}</span>
      </h2>
      {action}
    </div>
  );
}
