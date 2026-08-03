import { EmailQueueManagement } from "@/features/email-queue/components/email-queue-management";

export const metadata = {
  title: "Email Queue | Super Admin",
  description: "Monitor transactional email dispatch queue, delivery attempts, and retry failed dispatches.",
};

export default function EmailQueuePage() {
  return <EmailQueueManagement />;
}
