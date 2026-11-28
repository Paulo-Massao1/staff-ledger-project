import { AppShell } from "@/components/layout/app-shell";
import { Dashboard } from "@/features/dashboard/components/dashboard";

export default function DashboardPage() {
  return (
    <AppShell>
      <Dashboard />
    </AppShell>
  );
}
