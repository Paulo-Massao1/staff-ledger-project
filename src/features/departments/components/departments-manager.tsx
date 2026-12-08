"use client";

import { useEffect, useState, type FormEvent } from "react";

import { apiRequest, ApiClientError } from "@/lib/api-client";
import type { ApiResponse, PaginatedResponse } from "@/types/api";

type Department = { id: string; name: string; description: string | null };
type Profile = { role: "admin" | "hr_staff" };

export function DepartmentsManager() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [result, setResult] = useState<PaginatedResponse<Department> | null>(
    null,
  );
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      apiRequest<ApiResponse<Profile>>("/api/me", {
        signal: controller.signal,
        cache: "no-store",
      }),
      apiRequest<PaginatedResponse<Department>>(
        `/api/departments?page=${page}&pageSize=25`,
        { signal: controller.signal, cache: "no-store" },
      ),
    ])
      .then(([user, departments]) => {
        if (!controller.signal.aborted) {
          setProfile(user.data);
          setResult(departments);
          setError("");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult(null);
          setError("Unable to load departments. Please refresh and try again.");
        }
      });
    return () => controller.abort();
  }, [page, version]);

  async function saveDepartment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const body = {
        name: String(data.get("name") ?? "").trim(),
        description: String(data.get("description") ?? "").trim() || null,
      };
      await apiRequest(
        editing
          ? `/api/departments/${encodeURIComponent(editing.id)}`
          : "/api/departments",
        { method: editing ? "PATCH" : "POST", body },
      );
      setMessage(editing ? "Department updated." : "Department created.");
      setEditing(null);
      form.reset();
      setPage(1);
      setResult(null);
      setVersion((value) => value + 1);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to save department.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeDepartment(department: Department) {
    if (
      !window.confirm(
        `Delete ${department.name}? Departments with employees cannot be deleted.`,
      )
    )
      return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await apiRequest(
        `/api/departments/${encodeURIComponent(department.id)}`,
        { method: "DELETE", headers: { "Content-Type": "application/json" } },
      );
      setEditing(null);
      setMessage("Department deleted.");
      setPage(1);
      setResult(null);
      setVersion((value) => value + 1);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to delete department.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 space-y-6">
      {profile?.role === "admin" && (
        <form
          key={editing?.id ?? "new"}
          onSubmit={saveDepartment}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold">
            {editing ? "Edit department" : "Add department"}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-slate-800">
              Name
              <input
                name="name"
                defaultValue={editing?.name ?? ""}
                required
                maxLength={100}
                className="mt-2 h-11 w-full rounded-xl border border-slate-300 px-3 text-base"
              />
            </label>
            <label className="text-sm font-semibold text-slate-800">
              Description{" "}
              <span className="font-normal text-slate-500">(optional)</span>
              <input
                name="description"
                defaultValue={editing?.description ?? ""}
                maxLength={1000}
                className="mt-2 h-11 w-full rounded-xl border border-slate-300 px-3 text-base"
              />
            </label>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              disabled={saving}
              type="submit"
              className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editing
                  ? "Save changes"
                  : "Add department"}
            </button>
            {editing && (
              <button
                disabled={saving}
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="text-sm text-emerald-700">
          {message}
        </p>
      )}
      {!result && !error ? (
        <p role="status" className="text-slate-600">
          Loading departments...
        </p>
      ) : result?.data.length === 0 ? (
        <p className="text-slate-600">No departments found.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {result?.data.map((department) => (
            <article
              key={department.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-slate-950">
                {department.name}
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {department.description || "No description"}
              </p>
              {profile?.role === "admin" && (
                <div className="mt-5 flex gap-3">
                  <button
                    disabled={saving}
                    type="button"
                    onClick={() => {
                      setEditing(department);
                      setError("");
                      setMessage("");
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-50"
                  >
                    Edit
                  </button>
                  <button
                    disabled={saving}
                    type="button"
                    onClick={() => void removeDepartment(department)}
                    className="rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-700 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
      {result && result.pagination.totalPages > 1 && (
        <div className="flex items-center justify-end gap-3 text-sm">
          <button
            className="rounded border px-3 py-2 disabled:opacity-40"
            disabled={page <= 1 || saving}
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
            disabled={page >= result.pagination.totalPages || saving}
            onClick={() => {
              setResult(null);
              setPage(page + 1);
            }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
