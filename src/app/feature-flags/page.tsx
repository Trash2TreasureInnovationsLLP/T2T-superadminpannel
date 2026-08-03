import { FeatureFlagsManagement } from "@/features/feature-flags/components/feature-flags-management";

export const metadata = {
  title: "Feature Flags | Super Admin",
  description: "Dynamic feature flag toggles, environment rules, and deployment switches.",
};

export default function FeatureFlagsPage() {
  return <FeatureFlagsManagement />;
}
