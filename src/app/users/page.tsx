import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { UserManagement } from "@/features/users/components/user-management";

export default function UsersPage() {
  return (
    <DashboardLayout>
      <UserManagement />
    </DashboardLayout>
  );
}
