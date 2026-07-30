import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { UserProfileDetail } from "@/features/users/components/user-profile-detail";

export default function UserDetailPage() {
  return (
    <DashboardLayout>
      <UserProfileDetail />
    </DashboardLayout>
  );
}
