import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { RewardsManagement } from "@/features/rewards/components/rewards-management";

export default function CouponsPage() {
  return (
    <DashboardLayout>
      <RewardsManagement />
    </DashboardLayout>
  );
}
