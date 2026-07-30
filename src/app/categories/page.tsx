import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { CategoriesManagement } from "@/features/categories/components/categories-management";

export default function CategoriesPage() {
  return (
    <DashboardLayout>
      <CategoriesManagement />
    </DashboardLayout>
  );
}
