import type { ApiError } from "@/types/api";

export class ApiClientError extends Error {
  status: number;
  details?: ApiError;

  constructor(status: number, message: string, details?: ApiError) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

type ApiRequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
) {
  const response = await fetch(path, {
    ...options,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(options.body === undefined
        ? {}
        : { "Content-Type": "application/json" }),
      ...options.headers,
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const contentType = response.headers.get("content-type");
  const payload = contentType?.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const details = payload as ApiError | null;
    throw new ApiClientError(
      response.status,
      details?.message ?? "The request could not be completed.",
      details ?? undefined,
    );
  }

  return payload as T;
}
