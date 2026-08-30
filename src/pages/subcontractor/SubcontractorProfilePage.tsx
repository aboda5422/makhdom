import { useState } from "react";
import { LogOut } from "lucide-react";
import { MakhdomLogo } from "@/components/brand/MakhdomLogo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import SubcontractorLayout from "@/components/subcontractor/SubcontractorLayout";
import { useSubcontractorAuth } from "@/hooks/useSubcontractorAuth";
import { BRAND } from "@/lib/brand";

const SubcontractorProfilePage = () => {
  const { companyName } = useSubcontractorAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    toast({ title: "تم تسجيل الخروج" });
    navigate("/subcontractor/login");
    setLoading(false);
  };

  return (
    <SubcontractorLayout title="حسابي" backTo="/subcontractor">
      <div className="p-4 max-w-lg mx-auto space-y-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <MakhdomLogo variant="mark" className="h-14 w-14 shrink-0 object-contain" />
            <div>
              <p className="font-heading font-bold">{companyName || "المقاول الباطن"}</p>
              <p className="text-sm text-muted-foreground">{BRAND.fullNameAr}</p>
            </div>
          </CardContent>
        </Card>
        <Button variant="outline" className="w-full text-red-600" onClick={handleLogout} disabled={loading}>
          <LogOut className="h-4 w-4 ml-2" />
          تسجيل الخروج
        </Button>
      </div>
    </SubcontractorLayout>
  );
};

export default SubcontractorProfilePage;
