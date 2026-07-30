import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { SecurityManagement } from "@/features/security/components/security-management";

export default function SecurityPage() {
  return (
    <DashboardLayout>
      <SecurityManagement />
    </DashboardLayout>
  );
}
