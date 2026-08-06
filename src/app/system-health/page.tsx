import { SystemHealthView } from "@/features/system-health/components/system-health-view";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const metadata = {
  title: "System Health | Super Admin",
  description: "Real-time server infrastructure status, database engine, storage cluster, and API latency diagnostics.",
};

export default function SystemHealthPage() {
  return (
    <DashboardLayout>
      <SystemHealthView />
    </DashboardLayout>
  );
}
