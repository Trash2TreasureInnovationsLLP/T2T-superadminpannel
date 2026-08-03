import { SubscriptionsManagement } from "@/features/subscriptions/components/subscriptions-management";

export const metadata = {
  title: "Subscriptions | Super Admin",
  description: "Global enterprise SaaS subscriptions, recurring billing ledger, and account status.",
};

export default function SubscriptionsPage() {
  return <SubscriptionsManagement />;
}
