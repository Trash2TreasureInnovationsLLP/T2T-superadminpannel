import { IntegrationsManagement } from "@/features/integrations/components/integrations-management";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const metadata = {
  title: "Integrations | Super Admin",
  description: "Third-party service integrations, webhooks, payment processors, and AI engines.",
};

export default function IntegrationsPage() {
  return (
    <DashboardLayout>
      <IntegrationsManagement />
    </DashboardLayout>
  );
}
