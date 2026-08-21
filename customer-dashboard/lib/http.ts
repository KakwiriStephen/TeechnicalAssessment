import { getApiBaseUrl } from "@/lib/env";

export class ApiError extends Error {
  readonly status: number;
  readonly title: string;
  readonly fieldErrors: Readonly<Record<string, string>>;

  constructor(
    status: number,
    title: string,
    message: string,
    fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.title = title;
    this.fieldErrors = fieldErrors;
  }
}

export function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

function toFieldErrors(value: unknown): Record<string, string> {
  if (!isRecord(value)) {
    return {};
  }

  const errors: Record<string, string> = {};
  for (const [key, messages] of Object.entries(value)) {
    if (Array.isArray(messages) && typeof messages[0] === "string") {
      errors[key] = messages[0];
    } else if (typeof messages === "string") {
      errors[key] = messages;
    }
  }
  return errors;
}

function toApiError(status: number, payload: unknown): ApiError {
  if (isRecord(payload)) {
    const title = readString(payload.title) ?? "Request failed";
    const detail = readString(payload.detail) ?? title;
    return new ApiError(status, title, detail, toFieldErrors(payload.errors));
  }

  if (typeof payload === "string" && payload.trim().length > 0) {
    return new ApiError(status, "Request failed", payload);
  }

  return new ApiError(status, "Request failed", `The API returned status ${status}.`);
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  const payload: unknown = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    throw toApiError(response.status, payload);
  }

  return payload as T;
}
