import { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, Building2 } from "lucide-react";
import SubcontractorBottomNav from "./SubcontractorBottomNav";
import { useSubcontractorAuth } from "@/hooks/useSubcontractorAuth";
import { MakhdomLogo } from "@/components/brand/MakhdomLogo";
import { BRAND } from "@/lib/brand";
import { Badge } from "@/components/ui/badge";

interface SubcontractorLayoutProps {
  children: ReactNode;
  title?: string;
  backTo?: string;
}

const SubcontractorLayout = ({ children, title, backTo }: SubcontractorLayoutProps) => {
  const { loading, companyName } = useSubcontractorAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background" dir="rtl">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col" dir="rtl">
      <header className="sticky top-0 z-40 h-14 shrink-0 flex items-center gap-3 border-b bg-background/95 backdrop-blur px-4">
        {backTo ? (
          <button
            type="button"
            onClick={() => navigate(backTo)}
            className="shrink-0 rounded-full p-1.5 hover:bg-muted text-foreground"
            aria-label="رجوع"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        ) : (
          <Link to="/subcontractor" className="shrink-0">
            <MakhdomLogo variant="mark" />
          </Link>
        )}
        {title && <h1 className="font-heading font-bold text-lg truncate">{title}</h1>}
        <div className="mr-auto">
          <Badge variant="secondary" className="gap-1 font-medium max-w-[200px] truncate">
            <Building2 className="h-3 w-3 shrink-0 text-primary" />
            <span className="truncate">{companyName || "المقاول الباطن"}</span>
          </Badge>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto pb-16">{children}</main>
      <SubcontractorBottomNav />
    </div>
  );
};

export default SubcontractorLayout;
