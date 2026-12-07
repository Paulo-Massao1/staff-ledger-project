import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/ui/page-header";
import { ChangeHistory } from "@/features/history/components/change-history";
export default function HistoryPage() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="Audit trail"
        title="Change history"
        description="Review recorded employee position and salary changes."
      />
      <ChangeHistory />
    </AppShell>
  );
}
