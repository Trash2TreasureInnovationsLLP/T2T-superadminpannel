import { ApiKeysManagement } from "@/features/api-keys/components/api-keys-management";

export const metadata = {
  title: "API Keys | Super Admin",
  description: "Manage developer API secret keys, key rotation, and organization permissions.",
};

export default function ApiKeysPage() {
  return <ApiKeysManagement />;
}
