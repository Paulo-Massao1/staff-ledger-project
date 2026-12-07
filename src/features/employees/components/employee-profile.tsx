"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { apiRequest, ApiClientError } from "@/lib/api-client";
import type { ApiResponse, PaginatedResponse } from "@/types/api";

type Employee = {
  employee_number: string;
  first_name: string;
  last_name: string;
  email: string;
  position: string;
  salary: number;
  hire_date: string;
  status: "active" | "inactive";
  departments: { name: string } | null;
};
type History = {
  id: string;
  old_position: string;
  new_position: string;
  old_salary: number;
  new_salary: number;
  changed_at: string;
  profiles: { full_name: string } | null;
};
const salary = (value: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(
    value,
  );

export function EmployeeProfile({ employeeId }: { employeeId: string }) {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<PaginatedResponse<History> | null>(
    null,
  );
  const [historyError, setHistoryError] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<ApiResponse<Employee>>(
      `/api/employees/${encodeURIComponent(employeeId)}`,
      { signal: controller.signal, cache: "no-store" },
    )
      .then((result) => {
        if (!controller.signal.aborted) setEmployee(result.data);
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted)
          setError(
            err instanceof ApiClientError && err.status === 404
              ? "Employee not found."
              : "Unable to load employee details.",
          );
      });
    return () => controller.abort();
  }, [employeeId]);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<PaginatedResponse<History>>(
      `/api/employees/${encodeURIComponent(employeeId)}/history?page=${page}&pageSize=10`,
      { signal: controller.signal, cache: "no-store" },
    )
      .then((result) => {
        if (!controller.signal.aborted) {
          setHistory(result);
          setHistoryError("");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setHistory(null);
          setHistoryError("Unable to load employee history.");
        }
      });
    return () => controller.abort();
  }, [employeeId, page]);

  if (error)
    return (
      <p role="alert" className="text-red-700">
        {error}
      </p>
    );
  if (!employee)
    return (
      <p role="status" className="text-slate-600">
        Loading employee...
      </p>
    );

  return (
    <section aria-labelledby="employee-title">
      <Link
        href="/employees"
        className="text-sm font-semibold text-emerald-700 hover:underline"
      >
        Back to employees
      </Link>
      <div className="mt-5 rounded-2xl bg-slate-950 p-6 text-white sm:p-8">
        <p className="text-sm font-medium text-emerald-300">
          {employee.employee_number}
        </p>
        <h1 id="employee-title" className="mt-1 text-3xl font-semibold">
          {employee.first_name} {employee.last_name}
        </h1>
        <p className="mt-1 text-slate-300">
          {employee.position} ·{" "}
          {employee.departments?.name ?? "Department unavailable"}
        </p>
        <Link
          href={`/employees/${encodeURIComponent(employeeId)}/edit`}
          className="mt-5 inline-block rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-950"
        >
          Edit employee
        </Link>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold">Employee information</h2>
            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-slate-500">Work email</dt>
                <dd className="mt-1 font-medium">{employee.email}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Hire date</dt>
                <dd className="mt-1 font-medium">{employee.hire_date}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Status</dt>
                <dd className="mt-1 font-medium capitalize">
                  {employee.status}
                </dd>
              </div>
            </dl>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold">
              Position and salary history
            </h2>
            {historyError ? (
              <p role="alert" className="mt-4 text-red-700">
                {historyError}
              </p>
            ) : !history ? (
              <p role="status" className="mt-4 text-slate-600">
                Loading history...
              </p>
            ) : history.data.length === 0 ? (
              <p className="mt-4 text-slate-600">No changes recorded.</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {history.data.map((item) => (
                  <li
                    key={item.id}
                    className="space-y-1 py-4 text-sm text-slate-700"
                  >
                    <p className="font-semibold">
                      {new Date(item.changed_at).toLocaleString()}
                    </p>
                    {item.old_position !== item.new_position && (
                      <p>
                        Position: {item.old_position} → {item.new_position}
                      </p>
                    )}
                    {item.old_salary !== item.new_salary && (
                      <p>
                        Salary: {salary(item.old_salary)} →{" "}
                        {salary(item.new_salary)}
                      </p>
                    )}
                    <p className="text-slate-500">
                      Recorded by {item.profiles?.full_name ?? "Unknown"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            {history && history.pagination.totalPages > 1 && (
              <div className="mt-4 flex items-center gap-3 text-sm">
                <button
                  className="rounded border px-3 py-2 disabled:opacity-40"
                  disabled={page <= 1}
                  onClick={() => {
                    setHistory(null);
                    setPage(page - 1);
                  }}
                >
                  Previous
                </button>
                <span>
                  Page {page} of {history.pagination.totalPages}
                </span>
                <button
                  className="rounded border px-3 py-2 disabled:opacity-40"
                  disabled={page >= history.pagination.totalPages}
                  onClick={() => {
                    setHistory(null);
                    setPage(page + 1);
                  }}
                >
                  Next
                </button>
              </div>
            )}
          </section>
        </div>
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 h-fit">
          <h2 className="font-semibold">Current compensation</h2>
          <p className="mt-3 text-2xl font-semibold">
            {salary(employee.salary)}
          </p>
          <p className="mt-1 text-sm text-slate-500">Annual salary</p>
        </aside>
      </div>
    </section>
  );
}
