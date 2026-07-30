import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { NotificationsManagement } from "@/features/notifications/components/notifications-management";

export default function NotificationsPage() {
  return (
    <DashboardLayout>
      <NotificationsManagement />
    </DashboardLayout>
  );
}
