import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/ui/page-header";
import { EmployeeForm } from "@/features/employees/components/employee-form";
import { employeeDirectory } from "@/features/employees/data/employee-directory-data";

export default async function EditEmployeePage({
  params,
}: PageProps<"/employees/[employeeId]/edit">) {
  const { employeeId } = await params;
  const employee = employeeDirectory.find((item) => item.id === employeeId);
  if (!employee) notFound();
  return (
    <AppShell>
      <PageHeader
        eyebrow={employee.employeeNumber}
        title={`Edit ${employee.fullName}`}
        description="Update the current employee record. Position and salary changes should use the history workflow."
      />
      <EmployeeForm employee={employee} />
    </AppShell>
  );
}
