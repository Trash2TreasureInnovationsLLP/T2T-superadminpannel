import { AnnouncementsManagement } from "@/features/announcements/components/announcements-management";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const metadata = {
  title: "Announcements | Super Admin",
  description: "Global system announcement publishing, broadcast queue, and audience targeting.",
};

export default function AnnouncementsPage() {
  return (
    <DashboardLayout>
      <AnnouncementsManagement />
    </DashboardLayout>
  );
}
