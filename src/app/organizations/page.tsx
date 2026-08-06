import { OrganizationsManagement } from "@/features/organizations/components/organizations-management";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const metadata = {
  title: "Organizations | Super Admin",
  description: "Global Organization management, plans, and resource monitoring.",
};

export default function OrganizationsPage() {
  return (
    <DashboardLayout>
      <OrganizationsManagement />
    </DashboardLayout>
  );
}
