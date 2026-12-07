import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/ui/page-header";
import { EditEmployeeForm } from "@/features/employees/components/edit-employee-form";

export default async function EditEmployeePage({
  params,
}: PageProps<"/employees/[employeeId]/edit">) {
  const { employeeId } = await params;
  return (
    <AppShell>
      <PageHeader
        eyebrow="Employee records"
        title="Edit employee"
        description="Update employee details. Position and salary changes are recorded in history."
      />
      <EditEmployeeForm key={employeeId} employeeId={employeeId} />
    </AppShell>
  );
}
