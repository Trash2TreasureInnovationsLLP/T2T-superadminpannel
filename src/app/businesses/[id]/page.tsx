import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { BusinessDetail } from "@/features/businesses/components/business-detail";

export default function BusinessDetailPage() {
  return (
    <DashboardLayout>
      <BusinessDetail />
    </DashboardLayout>
  );
}
