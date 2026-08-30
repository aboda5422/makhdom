import { Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import SubcontractorLayout from "@/components/subcontractor/SubcontractorLayout";

const SubcontractorEarningsPage = () => (
  <SubcontractorLayout title="المستحقات" backTo="/subcontractor">
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          <Wallet className="h-10 w-10 mx-auto mb-3 opacity-40" />
          <p className="font-medium">المستحقات والتسويات</p>
          <p className="text-sm mt-1">متابعة المبالغ المستحقة والتسوية مع المنصة بعد خصم النسبة</p>
        </CardContent>
      </Card>
    </div>
  </SubcontractorLayout>
);

export default SubcontractorEarningsPage;
