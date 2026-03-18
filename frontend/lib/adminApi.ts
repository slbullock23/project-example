import type { Configuration, RunDetail, Result } from "./api";

// ── Token helpers ─────────────────────────────────────────────────────────────

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("blur_admin_token");
}

export function setAdminToken(token: string) {
  localStorage.setItem("blur_admin_token", token);
}

export function clearAdminToken() {
  localStorage.removeItem("blur_admin_token");
}

// ── Base fetch ────────────────────────────────────────────────────────────────

async function adminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) ?? {}),
  };
  const res = await fetch(`/api${path}`, { ...options, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Types ─────────────────────────────────────────────────────────────────────

export type AdminToken = { access_token: string; token_type: string };

export type UserAdminOut = {
  id: number;
  email: string;
  username: string;
  created_at: string;
  run_count: number;
};

export type RunWithOwner = {
  id: number;
  name: string;
  status: "pending" | "running" | "completed" | "failed";
  max_iterations: number;
  created_at: string;
  owner_username: string;
  summary: string | null;
};

export type { Configuration, RunDetail, Result };

// ── API calls ─────────────────────────────────────────────────────────────────

export const adminApi = {
  login: (username: string, password: string) =>
    adminFetch<AdminToken>("/admin/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  listUsers: () => adminFetch<UserAdminOut[]>("/admin/users"),

  deleteUser: (userId: number) =>
    adminFetch<void>(`/admin/users/${userId}`, { method: "DELETE" }),

  listAllRuns: () => adminFetch<RunWithOwner[]>("/admin/runs"),

  getAdminRun: (runId: number) => adminFetch<RunDetail>(`/admin/runs/${runId}`),

  getAdminConfigurations: (runId: number) =>
    adminFetch<Configuration[]>(`/admin/runs/${runId}/configurations`),
};
