"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { apiRequest } from "@/lib/api-client";
import type { PaginatedResponse } from "@/types/api";

type Employee = {
  id: string;
  employee_number: string;
  first_name: string;
  last_name: string;
  email: string;
  position: string;
  status: "active" | "inactive";
  departments: { id: string; name: string } | null;
};
type Department = { id: string; name: string };
const pageSize = 25;

export function EmployeeDirectory() {
  const [search, setSearch] = useState("");
  const [position, setPosition] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentError, setDepartmentError] = useState(false);
  const [result, setResult] = useState<PaginatedResponse<Employee> | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const debouncedPosition = useDebouncedValue(position, 300);

  useEffect(() => {
    const controller = new AbortController();
    async function loadDepartments() {
      try {
        const all: Department[] = [];
        let current = 1;
        let totalPages = 1;
        do {
          const response = await apiRequest<PaginatedResponse<Department>>(
            `/api/departments?page=${current}&pageSize=100`,
            { signal: controller.signal, cache: "no-store" },
          );
          all.push(...response.data);
          totalPages = response.pagination.totalPages;
          current += 1;
        } while (current <= totalPages);
        setDepartments(all);
      } catch {
        if (!controller.signal.aborted) setDepartmentError(true);
      }
    }
    void loadDepartments();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
    if (debouncedPosition.trim())
      params.set("position", debouncedPosition.trim());
    if (department) params.set("departmentId", department);
    if (status) params.set("status", status);

    async function loadEmployees() {
      setLoading(true);
      setError("");
      try {
        const data = await apiRequest<PaginatedResponse<Employee>>(
          `/api/employees?${params}`,
          {
            signal: controller.signal,
            cache: "no-store",
          },
        );
        if (!controller.signal.aborted) setResult(data);
      } catch (err) {
        if (!controller.signal.aborted) {
          setResult(null);
          setError(
            err instanceof Error ? err.message : "Unable to load employees.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void loadEmployees();
    return () => controller.abort();
  }, [debouncedSearch, debouncedPosition, department, status, page]);

  const total = result?.pagination.totalItems ?? 0;
  const totalPages = Math.max(1, result?.pagination.totalPages ?? 0);
  const first = total && result?.data.length ? (page - 1) * pageSize + 1 : 0;
  const last = first ? first + (result?.data.length ?? 0) - 1 : 0;
  const inputClass =
    "h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900";

  return (
    <section aria-labelledby="employee-directory-title">
      <p className="text-sm font-semibold text-emerald-700">People directory</p>
      <h1
        id="employee-directory-title"
        className="mt-2 text-3xl font-semibold text-slate-950"
      >
        Employees
      </h1>
      <p className="mt-3 text-base text-slate-600">
        Search by name or employee number and filter by department, exact job
        title, or status.
      </p>
      <Link
        href="/employees/new"
        className="mt-5 inline-block rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
      >
        Add employee
      </Link>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="text-sm font-semibold text-slate-700">
            Search
            <input
              className={`${inputClass} mt-2`}
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Name or employee number"
            />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Department
            <select
              className={`${inputClass} mt-2`}
              value={department}
              onChange={(event) => {
                setDepartment(event.target.value);
                setPage(1);
              }}
              disabled={departmentError}
            >
              <option value="">All departments</option>
              {departments.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Job title
            <input
              className={`${inputClass} mt-2`}
              value={position}
              onChange={(event) => {
                setPosition(event.target.value);
                setPage(1);
              }}
              placeholder="Exact job title"
            />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Status
            <select
              className={`${inputClass} mt-2`}
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
        </div>
        {departmentError && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            Unable to load department filters. Refresh to try again.
          </p>
        )}
        <p className="mt-5 text-sm text-slate-500">
          The directory does not include salary information.
        </p>

        {loading ? (
          <p role="status" className="py-10 text-sm text-slate-600">
            Loading employees...
          </p>
        ) : error ? (
          <p role="alert" className="py-10 text-sm text-red-700">
            {error}
          </p>
        ) : result?.data.length ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 pr-4">Employee</th>
                  <th className="pr-4">Number</th>
                  <th className="pr-4">Job title</th>
                  <th className="pr-4">Department</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.data.map((employee) => (
                  <tr key={employee.id}>
                    <td className="py-4 pr-4">
                      <Link
                        href={`/employees/${employee.id}`}
                        className="block font-semibold text-slate-900 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-600"
                      >
                        {employee.first_name} {employee.last_name}
                      </Link>
                      <span className="text-slate-500">{employee.email}</span>
                    </td>
                    <td className="pr-4">{employee.employee_number}</td>
                    <td className="pr-4">{employee.position}</td>
                    <td className="pr-4">
                      {employee.departments?.name ?? "Unavailable"}
                    </td>
                    <td className="capitalize">{employee.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-10 text-sm text-slate-600">No employees found.</p>
        )}

        {!loading && !error && result && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm text-slate-600">
            <p>
              Showing {first}–{last} of {total} employees
            </p>
            <div className="flex items-center gap-3">
              <button
                className="rounded-lg border border-slate-300 px-3 py-2 disabled:opacity-40"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                className="rounded-lg border border-slate-300 px-3 py-2 disabled:opacity-40"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
