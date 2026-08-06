import { CollectorsManagement } from "@/features/collectors/components/collectors-management";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const metadata = {
  title: "Collectors | Super Admin",
  description: "Waste collector fleet management, pickup stats, and vehicle tracking.",
};

export default function CollectorsPage() {
  return (
    <DashboardLayout>
      <CollectorsManagement />
    </DashboardLayout>
  );
}
