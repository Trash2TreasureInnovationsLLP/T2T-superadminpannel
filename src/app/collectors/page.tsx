import { CollectorsManagement } from "@/features/collectors/components/collectors-management";

export const metadata = {
  title: "Collectors | Super Admin",
  description: "Waste collector fleet management, pickup stats, and vehicle tracking.",
};

export default function CollectorsPage() {
  return <CollectorsManagement />;
}
