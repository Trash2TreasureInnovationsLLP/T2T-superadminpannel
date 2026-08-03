import { AnnouncementsManagement } from "@/features/announcements/components/announcements-management";

export const metadata = {
  title: "Announcements | Super Admin",
  description: "Global system announcement publishing, broadcast queue, and audience targeting.",
};

export default function AnnouncementsPage() {
  return <AnnouncementsManagement />;
}
