"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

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
  department_id: string;
};
type Department = { id: string; name: string };

export function EditEmployeeForm({ employeeId }: { employeeId: string }) {
  const router = useRouter();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const [result, firstPage] = await Promise.all([
          apiRequest<ApiResponse<Employee>>(
            `/api/employees/${encodeURIComponent(employeeId)}`,
            { signal: controller.signal, cache: "no-store" },
          ),
          apiRequest<PaginatedResponse<Department>>(
            "/api/departments?page=1&pageSize=100",
            { signal: controller.signal, cache: "no-store" },
          ),
        ]);
        const all = [...firstPage.data];
        for (let page = 2; page <= firstPage.pagination.totalPages; page++) {
          const next = await apiRequest<PaginatedResponse<Department>>(
            `/api/departments?page=${page}&pageSize=100`,
            { signal: controller.signal, cache: "no-store" },
          );
          all.push(...next.data);
        }
        if (!controller.signal.aborted) {
          setDepartments(all);
          setEmployee(result.data);
        }
      } catch {
        if (!controller.signal.aborted)
          setError("Unable to load employee details or departments.");
      }
    }
    void load();
    return () => controller.abort();
  }, [employeeId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!employee) return;
    const form = new FormData(event.currentTarget);
    const values = {
      employee_number: String(form.get("employee_number") ?? "").trim(),
      first_name: String(form.get("first_name") ?? "").trim(),
      last_name: String(form.get("last_name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      position: String(form.get("position") ?? "").trim(),
      salary: Number(form.get("salary")),
      hire_date: String(form.get("hire_date") ?? ""),
      department_id: String(form.get("department_id") ?? ""),
      status: String(form.get("status") ?? ""),
    };
    const changes = Object.fromEntries(
      Object.entries(values).filter(
        ([key, value]) => employee[key as keyof Employee] !== value,
      ),
    );
    setFieldErrors({});
    if (!Object.keys(changes).length) {
      setError("No changes to save.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await apiRequest(`/api/employees/${encodeURIComponent(employeeId)}`, {
        method: "PATCH",
        body: changes,
      });
      router.push(`/employees/${encodeURIComponent(employeeId)}`);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFieldErrors(err.details?.fieldErrors ?? {});
        setError(err.message);
      } else setError("Unable to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!employee)
    return (
      <p role={error ? "alert" : "status"} className="mt-6 text-slate-700">
        {error || "Loading employee..."}
      </p>
    );
  const fields = [
    ["employee_number", "Employee number", "text"],
    ["first_name", "First name", "text"],
    ["last_name", "Last name", "text"],
    ["email", "Work email", "email"],
    ["position", "Job title", "text"],
    ["salary", "Annual salary", "number"],
    ["hire_date", "Hire date", "date"],
  ] as const;
  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map(([name, label, type]) => (
          <label
            key={name}
            className="block text-sm font-semibold text-slate-800"
          >
            {label}
            <input
              name={name}
              type={type}
              defaultValue={employee[name]}
              required
              min={type === "number" ? "0" : undefined}
              step={type === "number" ? "0.01" : undefined}
              aria-invalid={Boolean(fieldErrors[name])}
              className="mt-2 h-11 w-full rounded-xl border border-slate-300 px-3 text-base"
            />
            {fieldErrors[name] && (
              <span className="mt-1 block text-red-700">
                {fieldErrors[name]}
              </span>
            )}
          </label>
        ))}
        <label className="block text-sm font-semibold text-slate-800">
          Department
          <select
            name="department_id"
            defaultValue={employee.department_id}
            required
            className="mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base"
          >
            {departments.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          {fieldErrors.department_id && (
            <span className="mt-1 block text-red-700">
              {fieldErrors.department_id}
            </span>
          )}
        </label>
        <label className="block text-sm font-semibold text-slate-800">
          Status
          <select
            name="status"
            defaultValue={employee.status}
            className="mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
      </div>
      {error && (
        <p role="alert" className="mt-5 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="mt-6 flex gap-3">
        <button
          disabled={saving}
          type="submit"
          className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
        <Link
          className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold"
          href={`/employees/${encodeURIComponent(employeeId)}`}
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
