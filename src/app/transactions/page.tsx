import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { TransactionsManagement } from "@/features/transactions/components/transactions-management";

export default function TransactionsPage() {
  return (
    <DashboardLayout>
      <TransactionsManagement />
    </DashboardLayout>
  );
}
