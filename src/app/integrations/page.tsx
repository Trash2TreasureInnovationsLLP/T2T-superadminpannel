import { IntegrationsManagement } from "@/features/integrations/components/integrations-management";

export const metadata = {
  title: "Integrations | Super Admin",
  description: "Third-party service integrations, webhooks, payment processors, and AI engines.",
};

export default function IntegrationsPage() {
  return <IntegrationsManagement />;
}
