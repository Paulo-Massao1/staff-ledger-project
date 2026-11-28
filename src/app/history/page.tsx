import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/ui/page-header";
import { ChangeHistory } from "@/features/history/components/change-history";
export default function HistoryPage() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="Audit trail"
        title="Change history"
        description="Review the append-only record of employee, position, salary, and department changes."
      />
      <ChangeHistory />
    </AppShell>
  );
}
