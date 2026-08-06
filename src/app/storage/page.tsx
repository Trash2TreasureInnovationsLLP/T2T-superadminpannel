import { StorageManagement } from "@/features/storage/components/storage-management";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export const metadata = {
  title: "Storage Metrics | Super Admin",
  description: "Monitor cloud media storage, file bucket usage, and quota limits.",
};

export default function StoragePage() {
  return (
    <DashboardLayout>
      <StorageManagement />
    </DashboardLayout>
  );
}
