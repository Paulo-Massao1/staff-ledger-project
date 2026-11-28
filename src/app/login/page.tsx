import type { Metadata } from "next";
import { BadgeCheck, Database, ShieldCheck } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your StaffLedger workspace.",
};

const securityHighlights = [
  {
    icon: ShieldCheck,
    title: "Role-based access",
    description:
      "Every account sees only the employee information it is authorized to access.",
  },
  {
    icon: Database,
    title: "One reliable record",
    description:
      "Employee details, departments, and status stay consistent across the organization.",
  },
  {
    icon: BadgeCheck,
    title: "Auditable changes",
    description:
      "Position and salary updates keep a clear record instead of replacing the past.",
  },
];

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-[minmax(24rem,0.9fr)_minmax(32rem,1.1fr)]">
      <section className="relative hidden min-h-screen overflow-hidden bg-slate-950 px-10 py-12 lg:flex lg:flex-col xl:px-16 xl:py-14">
        <div
          className="pointer-events-none absolute -right-32 -top-40 size-[30rem] rounded-full border border-emerald-300/10 bg-emerald-300/[0.04]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-48 -left-40 size-[34rem] rounded-full border border-white/[0.06] bg-white/[0.025]"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <BrandMark />
        </div>

        <div className="relative z-10 my-auto max-w-xl py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-300">
            People operations, organized
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-white xl:text-5xl">
            Employee records your team can trust.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">
            StaffLedger gives HR a secure place to manage employee information
            while keeping access clear and accountable.
          </p>

          <ul className="mt-10 space-y-5">
            {securityHighlights.map((item) => {
              const Icon = item.icon;

              return (
                <li key={item.title} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-300/10 text-emerald-300">
                    <Icon
                      className="size-5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <p className="text-base font-semibold text-white">
                      {item.title}
                    </p>
                    <p className="mt-1 max-w-md text-sm leading-6 text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative z-10 text-sm text-slate-500">
          Internal access only · StaffLedger
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10 sm:px-8 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <div className="inline-flex rounded-xl bg-slate-950 p-2.5">
              <BrandMark compact />
            </div>
            <p className="mt-3 text-lg font-semibold tracking-[-0.03em] text-slate-950">
              StaffLedger
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-emerald-700">
              Welcome back
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-4xl">
              Sign in to your workspace
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-600">
              Use the work email associated with your StaffLedger account.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_50px_-28px_rgba(15,23,42,0.3)] sm:p-8">
            <LoginForm />
          </div>

          <p className="mt-6 text-center text-sm leading-6 text-slate-500">
            Need an account or cannot sign in? Contact your StaffLedger
            administrator.
          </p>
        </div>
      </section>
    </main>
  );
}
