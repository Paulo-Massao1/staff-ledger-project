"use client";

import { ChevronDown, UserPlus } from "lucide-react";
import { type FormEvent, useState } from "react";
import type { UserRole } from "@/types/api";

type Account = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: "Active" | "Invited";
};
const initialAccounts: Account[] = [
  {
    id: 1,
    name: "Jordan Lee",
    email: "jordan.lee@staffledger.demo",
    role: "hr",
    status: "Active",
  },
  {
    id: 2,
    name: "Morgan Reed",
    email: "morgan.reed@staffledger.demo",
    role: "admin",
    status: "Active",
  },
  {
    id: 3,
    name: "Priya Shah",
    email: "priya.shah@staffledger.demo",
    role: "employee",
    status: "Active",
  },
];

export function UserAccessManager() {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [message, setMessage] = useState("");
  function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const role = String(data.get("role") ?? "employee") as UserRole;
    if (!email) return;
    setAccounts((items) => [
      ...items,
      { id: Date.now(), name: "Pending user", email, role, status: "Invited" },
    ]);
    form.reset();
    setMessage("Account request prepared for the Admin API.");
  }
  return (
    <div>
      <form
        onSubmit={createAccount}
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="text-lg font-semibold text-slate-950">Create account</h2>
        <p className="mt-1 text-sm text-slate-500">
          Admin-only operation. The server must assign roles and create the
          Supabase user.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_12rem_auto]">
          <input
            required
            name="email"
            type="email"
            placeholder="employee@company.com"
            aria-label="Employee email"
            className="h-11 rounded-xl border border-slate-300 px-3.5 text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
          />
          <label className="relative">
            <span className="sr-only">Role</span>
            <select
              name="role"
              className="h-11 w-full appearance-none rounded-xl border border-slate-300 px-3.5 pr-9 text-base outline-none"
            >
              <option value="employee">Employee</option>
              <option value="hr">HR</option>
              <option value="admin">Admin</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2" />
          </label>
          <button className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-slate-800">
            <UserPlus className="size-4" />
            Create
          </button>
        </div>
        <p
          aria-live="polite"
          className="mt-3 text-sm font-medium text-emerald-700"
        >
          {message}
        </p>
      </form>
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-[0.08em] text-slate-500">
              <tr>
                <th className="px-6 py-3.5">User</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {accounts.map((account) => (
                <tr key={account.id}>
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-slate-900">
                      {account.name}
                    </p>
                    <p className="text-xs text-slate-500">{account.email}</p>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold uppercase text-slate-600">
                    {account.role}
                  </td>
                  <td className="px-6 py-4">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      {account.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
