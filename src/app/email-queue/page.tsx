import { EmailQueueManagement } from "@/features/email-queue/components/email-queue-management";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const metadata = {
  title: "Email Queue | Super Admin",
  description: "Monitor transactional email dispatch queue, delivery attempts, and retry failed dispatches.",
};

export default function EmailQueuePage() {
  return (
    <DashboardLayout>
      <EmailQueueManagement />
    </DashboardLayout>
  );
}
