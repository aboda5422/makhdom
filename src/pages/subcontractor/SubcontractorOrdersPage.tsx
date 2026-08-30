import { ClipboardList } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import SubcontractorLayout from "@/components/subcontractor/SubcontractorLayout";

const SubcontractorOrdersPage = () => (
  <SubcontractorLayout title="الطلبات" backTo="/subcontractor">
    <div className="p-4 max-w-lg mx-auto">
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          <ClipboardList className="h-10 w-10 mx-auto mb-3 opacity-40" />
          <p className="font-medium">طلبات الخدمة</p>
          <p className="text-sm mt-1">ستظهر الطلبات الواردة في نطاقك الجغرافي هنا — أول مقاول يقبل يلتقط الطلب</p>
        </CardContent>
      </Card>
    </div>
  </SubcontractorLayout>
);

export default SubcontractorOrdersPage;
