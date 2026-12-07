import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/ui/page-header";
import { ProfileForm } from "@/features/profile/components/profile-form";
export default function ProfilePage() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="Personal workspace"
        title="My profile"
        description="Review your StaffLedger account and access role."
      />
      <ProfileForm />
    </AppShell>
  );
}
