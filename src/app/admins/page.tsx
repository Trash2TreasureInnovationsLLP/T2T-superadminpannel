import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { AdminManagement } from "@/features/admins/components/admin-management";

export default function AdminsPage() {
  return (
    <DashboardLayout>
      <AdminManagement />
    </DashboardLayout>
  );
}
