import { StatesManagement } from "@/features/states/components/states-management";

export const metadata = {
  title: "States Coverage | Super Admin",
  description: "Manage regional states coverage, ISO codes, and state-level admin zones.",
};

export default function StatesPage() {
  return <StatesManagement />;
}
