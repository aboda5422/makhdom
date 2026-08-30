import { Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import SubcontractorLayout from "@/components/subcontractor/SubcontractorLayout";

const SubcontractorTechniciansPage = () => (
  <SubcontractorLayout title="الفنيون" backTo="/subcontractor">
    <div className="p-4 max-w-lg mx-auto">
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          <Users className="h-10 w-10 mx-auto mb-3 opacity-40" />
          <p className="font-medium">إدارة الفنيين التابعين</p>
          <p className="text-sm mt-1">عرض وإدارة الفنيين، توجيه الطلبات، ومتابعة أدائهم</p>
        </CardContent>
      </Card>
    </div>
  </SubcontractorLayout>
);

export default SubcontractorTechniciansPage;
