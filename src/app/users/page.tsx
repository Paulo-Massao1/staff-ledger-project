import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/ui/page-header";
import { UserAccessManager } from "@/features/users/components/user-access-manager";
export default function UsersPage() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="Admin workspace"
        title="User access"
        description="Create accounts, assign roles, and review access to StaffLedger."
      />
      <UserAccessManager />
    </AppShell>
  );
}
