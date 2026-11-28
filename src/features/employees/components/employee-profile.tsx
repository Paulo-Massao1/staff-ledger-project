import { CalendarDays, Mail, MapPin, Pencil, ShieldCheck } from "lucide-react";
import Link from "next/link";

import type { DirectoryEmployee } from "@/features/employees/data/employee-directory-data";
import { RecordChangeForm } from "@/features/employees/components/record-change-form";

export function EmployeeProfile({ employee }: { employee: DirectoryEmployee }) {
  return (
    <div>
      <div className="flex flex-col gap-5 rounded-2xl bg-slate-950 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-center gap-4">
          <span className="grid size-16 place-items-center rounded-2xl bg-emerald-300 text-lg font-bold text-slate-950">
            {employee.initials}
          </span>
          <div>
            <p className="text-sm font-medium text-emerald-300">
              {employee.employeeNumber}
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.04em]">
              {employee.fullName}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              {employee.title} · {employee.department}
            </p>
          </div>
        </div>
        <Link
          href={`/employees/${employee.id}/edit`}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
        >
          <Pencil className="size-4" aria-hidden="true" />
          Edit employee
        </Link>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-slate-950">
              Employee information
            </h2>
            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              <Info icon={Mail} label="Work email" value={employee.email} />
              <Info icon={MapPin} label="Location" value={employee.location} />
              <Info
                icon={CalendarDays}
                label="Hire date"
                value="April 17, 2023"
              />
              <Info icon={ShieldCheck} label="Status" value={employee.status} />
            </dl>
          </section>
          <RecordChangeForm />
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-slate-950">
              Position and salary history
            </h2>
            <ol className="mt-5 space-y-5 border-l border-slate-200 pl-5">
              <HistoryItem
                date="Jan 15, 2026"
                title="Promotion recorded"
                description={`Moved into ${employee.title}; compensation updated by HR.`}
              />
              <HistoryItem
                date="Jul 1, 2025"
                title="Salary adjustment"
                description="Annual compensation review completed by HR."
              />
              <HistoryItem
                date="Apr 17, 2023"
                title="Employee started"
                description={`Joined ${employee.department} as a new employee.`}
              />
            </ol>
          </section>
        </div>
        <aside className="space-y-6">
          <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700">
              HR and Admin only
            </p>
            <p className="mt-3 text-sm text-emerald-900">
              Compensation must be returned only after server-side role
              authorization.
            </p>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-950">
              Current compensation
            </h2>
            <p className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
              C$98,500
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Annual salary · demo value
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div>
        <dt className="text-xs font-medium text-slate-500">{label}</dt>
        <dd className="mt-1 text-sm font-semibold text-slate-800">{value}</dd>
      </div>
    </div>
  );
}
function HistoryItem({
  date,
  title,
  description,
}: {
  date: string;
  title: string;
  description: string;
}) {
  return (
    <li className="relative">
      <span className="absolute -left-[1.57rem] top-1 size-2 rounded-full bg-emerald-500" />
      <time className="text-xs font-medium text-slate-500">{date}</time>
      <p className="mt-1 text-sm font-semibold text-slate-900">{title}</p>
      <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
    </li>
  );
}
