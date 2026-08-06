import { SubscriptionsManagement } from "@/features/subscriptions/components/subscriptions-management";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const metadata = {
  title: "Subscriptions | Super Admin",
  description: "Global enterprise SaaS subscriptions, recurring billing ledger, and account status.",
};

export default function SubscriptionsPage() {
  return (
    <DashboardLayout>
      <SubscriptionsManagement />
    </DashboardLayout>
  );
}
