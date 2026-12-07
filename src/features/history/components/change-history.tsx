"use client";

import { useEffect, useState } from "react";

import { apiRequest } from "@/lib/api-client";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { PaginatedResponse } from "@/types/api";

type HistoryEntry = {
  id: string;
  old_position: string;
  new_position: string;
  old_salary: number;
  new_salary: number;
  changed_at: string;
  employees: {
    first_name: string;
    last_name: string;
    employee_number: string;
  } | null;
  profiles: { full_name: string } | null;
};

const salary = (value: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(
    value,
  );

export function ChangeHistory() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [result, setResult] = useState<PaginatedResponse<HistoryEntry> | null>(
    null,
  );
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), pageSize: "25" });
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
    apiRequest<PaginatedResponse<HistoryEntry>>(`/api/history?${params}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then((response) => {
        if (!controller.signal.aborted) {
          setResult(response);
          setError("");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult(null);
          setError("Unable to load history. Please refresh and try again.");
        }
      });
    return () => controller.abort();
  }, [page, debouncedSearch]);

  return (
    <section
      aria-label="Employee change history"
      className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="border-b border-slate-100 p-5">
        <label className="block text-sm font-semibold text-slate-700">
          Search employee
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Name or employee number"
            className="mt-3 block h-11 w-full max-w-xl rounded-xl border border-slate-300 px-3 text-base"
          />
        </label>
      </div>
      {error ? (
        <p role="alert" className="p-6 text-red-700">
          {error}
        </p>
      ) : !result ? (
        <p role="status" className="p-6 text-slate-600">
          Loading history...
        </p>
      ) : result.data.length === 0 ? (
        <p className="p-6 text-slate-600">
          No position or salary changes recorded.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {result.data.map((entry) => (
            <li
              key={entry.id}
              className="grid gap-3 p-5 sm:grid-cols-[1fr_1.5fr_auto] sm:items-center sm:px-6"
            >
              <div>
                <p className="font-semibold text-slate-900">
                  {entry.employees
                    ? `${entry.employees.first_name} ${entry.employees.last_name}`
                    : "Employee unavailable"}
                </p>
                <p className="text-sm text-slate-500">
                  {entry.employees?.employee_number}
                </p>
              </div>
              <div className="text-sm text-slate-700">
                {entry.old_position !== entry.new_position && (
                  <p>
                    Position: {entry.old_position} → {entry.new_position}
                  </p>
                )}
                {entry.old_salary !== entry.new_salary && (
                  <p>
                    Salary: {salary(entry.old_salary)} →{" "}
                    {salary(entry.new_salary)}
                  </p>
                )}
                <p className="mt-1 text-slate-500">
                  Recorded by {entry.profiles?.full_name ?? "Unknown"}
                </p>
              </div>
              <time
                dateTime={entry.changed_at}
                className="text-sm text-slate-500"
              >
                {new Date(entry.changed_at).toLocaleString()}
              </time>
            </li>
          ))}
        </ul>
      )}
      {result && result.pagination.totalPages > 1 && (
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 p-4 text-sm">
          <button
            className="rounded border px-3 py-2 disabled:opacity-40"
            disabled={page <= 1}
            onClick={() => {
              setResult(null);
              setPage(page - 1);
            }}
          >
            Previous
          </button>
          <span>
            Page {page} of {result.pagination.totalPages}
          </span>
          <button
            className="rounded border px-3 py-2 disabled:opacity-40"
            disabled={page >= result.pagination.totalPages}
            onClick={() => {
              setResult(null);
              setPage(page + 1);
            }}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
