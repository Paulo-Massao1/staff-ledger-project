import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { EmployeeProfile } from "@/features/employees/components/employee-profile";
import { employeeDirectory } from "@/features/employees/data/employee-directory-data";

export default async function EmployeePage({
  params,
}: PageProps<"/employees/[employeeId]">) {
  const { employeeId } = await params;
  const employee = employeeDirectory.find((item) => item.id === employeeId);
  if (!employee) notFound();
  return (
    <AppShell>
      <EmployeeProfile employee={employee} />
    </AppShell>
  );
}
