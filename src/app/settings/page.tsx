import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { SystemSettings } from "@/features/settings/components/system-settings";

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <SystemSettings />
    </DashboardLayout>
  );
}
