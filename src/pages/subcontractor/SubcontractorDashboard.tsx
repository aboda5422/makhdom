import { Link } from "react-router-dom";
import { ClipboardList, Users, Wallet, Clock, CheckCircle, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import SubcontractorLayout from "@/components/subcontractor/SubcontractorLayout";
import { useSubcontractorAuth } from "@/hooks/useSubcontractorAuth";
import { BRAND } from "@/lib/brand";

const SubcontractorDashboard = () => {
  const { loading, companyName } = useSubcontractorAuth();

  const statTiles = [
    { to: "/subcontractor/orders?tab=new", icon: ClipboardList, value: "—", label: "طلبات جديدة", iconClass: "bg-[#C9A227]/15 text-[#0F2744]" },
    { to: "/subcontractor/orders?tab=active", icon: Clock, value: "—", label: "قيد التنفيذ", iconClass: "bg-amber-50 text-amber-600" },
    { to: "/subcontractor/orders?tab=done", icon: CheckCircle, value: "—", label: "مكتملة", iconClass: "bg-emerald-50 text-emerald-600" },
    { to: "/subcontractor/earnings", icon: Wallet, value: "—", label: "المستحقات (ر.س)", iconClass: "bg-primary/10 text-primary" },
  ];

  if (loading) {
    return (
      <SubcontractorLayout title="الرئيسية">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </SubcontractorLayout>
    );
  }

  return (
    <SubcontractorLayout title="الرئيسية">
      <div className="p-4 md:p-6 space-y-4 max-w-lg mx-auto">
        <div className="rounded-2xl bg-gradient-to-l from-[#C9A227]/10 to-[#0F2744]/5 border border-[#0F2744]/8 p-5">
          <h2 className="font-heading font-bold text-lg">
            مرحباً{companyName ? `، ${companyName}` : ""}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">{BRAND.taglineAr}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {statTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <Link key={tile.to} to={tile.to}>
                <Card className="hover:border-primary/40 transition-colors h-full">
                  <CardContent className="p-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${tile.iconClass}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="text-2xl font-heading font-bold">{tile.value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{tile.label}</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        <Card>
          <CardContent className="p-5 text-center text-muted-foreground text-sm">
            <Users className="h-8 w-8 mx-auto mb-2 opacity-40" />
            <p>ستظهر هنا إحصائيات الطلبات والفنيين بعد ربط قاعدة البيانات</p>
          </CardContent>
        </Card>
      </div>
    </SubcontractorLayout>
  );
};

export default SubcontractorDashboard;
