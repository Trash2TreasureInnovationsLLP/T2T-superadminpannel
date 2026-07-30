import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { RoleManagement } from "@/features/roles/components/role-management";

export default function RolesPage() {
  return (
    <DashboardLayout>
      <RoleManagement />
    </DashboardLayout>
  );
}
