import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { CitiesManagement } from "@/features/cities/components/cities-management";

export default function CitiesPage() {
  return (
    <DashboardLayout>
      <CitiesManagement />
    </DashboardLayout>
  );
}
