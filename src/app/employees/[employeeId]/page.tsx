import { AppShell } from "@/components/layout/app-shell";
import { EmployeeProfile } from "@/features/employees/components/employee-profile";

export default async function EmployeePage({
  params,
}: PageProps<"/employees/[employeeId]">) {
  const { employeeId } = await params;
  return (
    <AppShell>
      <EmployeeProfile key={employeeId} employeeId={employeeId} />
    </AppShell>
  );
}
