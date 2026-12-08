import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/ui/page-header";
import { DepartmentsManager } from "@/features/departments/components/departments-manager";
export default function DepartmentsPage() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="Employee records"
        title="Departments"
        description="Create and review the departments used to organize employee records."
      />
      <DepartmentsManager />
    </AppShell>
  );
}
