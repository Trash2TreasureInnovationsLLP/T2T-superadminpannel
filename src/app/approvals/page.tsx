import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { ApprovalCenter } from "@/features/approvals/components/approval-center";

export default function ApprovalsPage() {
  return (
    <DashboardLayout>
      <ApprovalCenter />
    </DashboardLayout>
  );
}
