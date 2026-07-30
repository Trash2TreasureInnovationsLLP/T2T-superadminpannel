import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { BusinessManagement } from "@/features/businesses/components/business-management";

export default function BusinessesPage() {
  return (
    <DashboardLayout>
      <BusinessManagement />
    </DashboardLayout>
  );
}
