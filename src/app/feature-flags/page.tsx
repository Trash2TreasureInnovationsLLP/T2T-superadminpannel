import { FeatureFlagsManagement } from "@/features/feature-flags/components/feature-flags-management";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const metadata = {
  title: "Feature Flags | Super Admin",
  description: "Dynamic feature flag toggles, environment rules, and deployment switches.",
};

export default function FeatureFlagsPage() {
  return (
    <DashboardLayout>
      <FeatureFlagsManagement />
    </DashboardLayout>
  );
}
