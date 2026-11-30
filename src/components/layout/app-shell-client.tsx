"use client";

import {
  Building2,
  History,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useState } from "react";

import { BrandMark } from "@/components/brand-mark";
import { createClient } from "@/lib/supabase/client";

type AppShellProps = {
  children: ReactNode;
  profile: { full_name: string; role: "admin" | "hr_staff" };
};

type NavigationItem = {
  label: string;
  icon: LucideIcon;
  href: string;
  available: boolean;
};

const navigationItems: NavigationItem[] = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
    available: true,
  },
  {
    label: "Employee directory",
    icon: Users,
    href: "/employees",
    available: true,
  },
  {
    label: "My profile",
    icon: UserRound,
    href: "/profile",
    available: true,
  },
  {
    label: "Departments",
    icon: Building2,
    href: "/departments",
    available: true,
  },
  {
    label: "Change history",
    icon: History,
    href: "/history",
    available: true,
  },
  {
    label: "User access",
    icon: ShieldCheck,
    href: "/users",
    available: true,
  },
];

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary navigation" className="mt-9">
      <p className="px-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
        Workspace
      </p>
      <ul className="mt-3 space-y-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);

          if (!item.available) {
            return (
              <li key={item.label}>
                <span
                  className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500"
                  aria-disabled="true"
                >
                  <Icon className="size-[1.125rem]" strokeWidth={1.8} />
                  <span>{item.label}</span>
                </span>
              </li>
            );
          }

          return (
            <li key={item.label}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 ${
                  isActive
                    ? "bg-white/10 shadow-[inset_3px_0_0_#34d399] hover:bg-white/15"
                    : "hover:bg-white/[0.07]"
                }`}
                style={{ color: isActive ? "#ffffff" : "#cbd5e1" }}
              >
                <Icon
                  className="size-[1.125rem]"
                  style={{ color: isActive ? "#6ee7b7" : "#94a3b8" }}
                  strokeWidth={isActive ? 2 : 1.8}
                />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function SidebarContent({
  onNavigate,
  profile,
}: {
  onNavigate?: () => void;
  profile: AppShellProps["profile"];
}) {
  const initials = profile.full_name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const roleLabel = profile.role === "admin" ? "Administrator" : "HR staff";
  return (
    <div className="flex h-full flex-col overflow-y-auto px-5 py-6">
      <div className="shrink-0">
        <BrandMark />
        <Navigation onNavigate={onNavigate} />
      </div>

      <div className="mt-auto shrink-0 border-t border-white/10 pt-5">
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.06] p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-700 text-sm font-semibold text-slate-100">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {profile.full_name}
            </p>
            <p className="truncate text-xs text-slate-400">{roleLabel}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AppShellClient({ children, profile }: AppShellProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const router = useRouter();
  const initials = profile.full_name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const roleLabel = profile.role === "admin" ? "Administrator" : "HR staff";

  async function handleSignOut() {
    setSignOutError("");
    try {
      const { error } = await createClient().auth.signOut();
      if (error) throw error;
      router.replace("/login");
      router.refresh();
    } catch {
      setSignOutError("Unable to sign out. Please try again.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 bg-slate-950 lg:block">
        <SidebarContent profile={profile} />
      </aside>

      {isMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm"
            onClick={() => setIsMenuOpen(false)}
          />
          <aside className="relative h-full w-[min(18rem,86vw)] bg-slate-950 shadow-2xl">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setIsMenuOpen(false)}
              className="absolute right-4 top-5 grid size-10 place-items-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
            >
              <X className="size-5" />
            </button>
            <SidebarContent
              profile={profile}
              onNavigate={() => setIsMenuOpen(false)}
            />
          </aside>
        </div>
      )}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
            <div className="flex items-center gap-3">
              <span role="alert" className="text-sm text-red-700">
                {signOutError}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="text-sm font-semibold text-slate-700 hover:text-slate-950"
              >
                Sign out
              </button>
              <button
                type="button"
                aria-label="Open navigation"
                aria-expanded={isMenuOpen}
                onClick={() => setIsMenuOpen(true)}
                className="grid size-10 place-items-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 lg:hidden"
              >
                <Menu className="size-5" />
              </button>
              <div className="lg:hidden">
                <span className="text-base font-semibold tracking-[-0.03em] text-slate-950">
                  StaffLedger
                </span>
              </div>
              <p className="hidden text-sm font-medium text-slate-500 lg:block">
                People operations workspace
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden text-right sm:block">
                <span className="block text-sm font-semibold text-slate-900">
                  {profile.full_name}
                </span>
                <span className="block text-xs text-slate-500">
                  {roleLabel}
                </span>
              </span>
              <span className="grid size-9 place-items-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                {initials}
              </span>
            </div>
          </div>
        </header>

        <main id="main-content" className="px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <div className="mx-auto w-full max-w-[90rem]">{children}</div>
        </main>
      </div>
    </div>
  );
}
