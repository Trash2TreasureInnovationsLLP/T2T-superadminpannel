import { RevenueManagement } from "@/features/revenue/components/revenue-management";

export const metadata = {
  title: "Platform Revenue | Super Admin",
  description: "Enterprise gross revenue, subscription ARR, payout ledgers, and financial analytics.",
};

export default function RevenuePage() {
  return <RevenueManagement />;
}
