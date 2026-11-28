import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/ui/page-header";
import { EmployeeForm } from "@/features/employees/components/employee-form";

export default function NewEmployeePage() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="Employee records"
        title="Add employee"
        description="Create the personal and employment details required for a new employee record."
      />
      <EmployeeForm />
    </AppShell>
  );
}
