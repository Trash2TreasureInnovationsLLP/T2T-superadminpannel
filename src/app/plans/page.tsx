import { PlansManagement } from "@/features/plans/components/plans-management";

export const metadata = {
  title: "SaaS Plans | Super Admin",
  description: "Manage subscription plans, pricing tiers, user limits, and storage quotas.",
};

export default function PlansPage() {
  return <PlansManagement />;
}
