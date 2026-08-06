import { SupportTicketsManagement } from "@/features/support-tickets/components/tickets-management";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const metadata = {
  title: "Support Tickets | Super Admin",
  description: "User and business support tickets resolution queue and tracking.",
};

export default function SupportTicketsPage() {
  return (
    <DashboardLayout>
      <SupportTicketsManagement />
    </DashboardLayout>
  );
}
