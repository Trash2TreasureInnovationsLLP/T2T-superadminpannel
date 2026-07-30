import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { AuditLogsView } from "@/features/audit-logs/components/audit-logs-view";

export default function AuditLogsPage() {
  return (
    <DashboardLayout>
      <AuditLogsView isAuditOnly={true} />
    </DashboardLayout>
  );
}
