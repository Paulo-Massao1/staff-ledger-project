import type { Metadata } from "next";

import { AppShell } from "@/components/layout/app-shell";
import { EmployeeDirectory } from "@/features/employees/components/employee-directory";

export const metadata: Metadata = {
  title: "Employees",
  description: "Search and filter the StaffLedger employee directory.",
};

export default function EmployeesPage() {
  return (
    <AppShell>
      <EmployeeDirectory />
    </AppShell>
  );
}
