"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";

const entries = [
  {
    id: 1,
    employee: "Maya Chen",
    change: "Promotion",
    detail: "Product Designer → Senior Product Designer",
    author: "Jordan Lee",
    date: "Nov 27, 2026",
  },
  {
    id: 2,
    employee: "Noah Williams",
    change: "Salary",
    detail: "Annual compensation updated",
    author: "Jordan Lee",
    date: "Nov 26, 2026",
  },
  {
    id: 3,
    employee: "Daniel Martin",
    change: "Department",
    detail: "Operations → Customer Success",
    author: "Morgan Reed",
    date: "Nov 24, 2026",
  },
  {
    id: 4,
    employee: "Priya Shah",
    change: "Created",
    detail: "Employee record created",
    author: "Jordan Lee",
    date: "Nov 22, 2026",
  },
];

export function ChangeHistory() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(
    () =>
      entries.filter((entry) =>
        `${entry.employee} ${entry.change} ${entry.detail}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [query],
  );
  return (
    <div className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5 sm:p-6">
        <div className="relative max-w-xl">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search employee or change"
            className="h-11 w-full rounded-xl border border-slate-300 pl-10 pr-3.5 text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
          />
        </div>
      </div>
      <ul className="divide-y divide-slate-100">
        {filtered.map((entry) => (
          <li
            key={entry.id}
            className="grid gap-3 p-5 sm:grid-cols-[1fr_1.5fr_auto] sm:items-center sm:px-6"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {entry.employee}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.08em] text-emerald-700">
                {entry.change}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-700">{entry.detail}</p>
              <p className="mt-1 text-xs text-slate-500">
                Recorded by {entry.author}
              </p>
            </div>
            <time className="text-xs text-slate-500">{entry.date}</time>
          </li>
        ))}
      </ul>
    </div>
  );
}
