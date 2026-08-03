import { StorageManagement } from "@/features/storage/components/storage-management";

export const metadata = {
  title: "Storage Metrics | Super Admin",
  description: "Monitor cloud media storage, file bucket usage, and quota limits.",
};

export default function StoragePage() {
  return <StorageManagement />;
}
