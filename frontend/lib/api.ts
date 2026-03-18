// ── Token helpers ─────────────────────────────────────────────────────────────

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("blur_token");
}

export function setToken(token: string) {
  localStorage.setItem("blur_token", token);
}

export function clearToken() {
  localStorage.removeItem("blur_token");
}

// ── Base fetch ────────────────────────────────────────────────────────────────

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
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

export type Token = { access_token: string; token_type: string };

export type User = {
  id: number;
  email: string;
  username: string;
  created_at: string;
};

export type Constraint = {
  id: number;
  metric: "power" | "timing" | "area";
  min_val: number | null;
  max_val: number | null;
};

export type KnobSpec = {
  name: string;
  min_val: number;
  max_val: number;
};

export type RunSummary = {
  id: number;
  name: string;
  status: "pending" | "running" | "completed" | "failed";
  max_iterations: number;
  created_at: string;
  summary: string | null;
};

export type RunDetail = RunSummary & {
  description: string | null;
  updated_at: string;
  constraints: Constraint[];
  knob_specs: KnobSpec[] | null;
};

export type Result = {
  id: number;
  configuration_id: number;
  wns: number | null;
  tns: number | null;
  power: number | null;
  area: number | null;
  status: string;
  ai_explanation: string | null;
  engine_name: string | null;
  created_at: string;
};

export type Configuration = {
  id: number;
  iteration: number;
  knobs: Record<string, number>;
  result: Result | null;
};

export type MetricPrediction = { mean: number; std: number };

export type PredictionResponse = {
  wns: MetricPrediction;
  power: MetricPrediction;
  area: MetricPrediction;
  data_points: number;
  engine: string;
};

// ── API calls ─────────────────────────────────────────────────────────────────

export const api = {
  // Auth
  register: (email: string, username: string, password: string) =>
    apiFetch<Token>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, username, password }),
    }),

  login: (email: string, password: string) =>
    apiFetch<Token>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  demo: () =>
    apiFetch<Token>("/auth/demo", { method: "POST" }),

  getMe: () => apiFetch<User>("/auth/me"),

  // Runs
  createRun: (payload: {
    name: string;
    description?: string;
    max_iterations: number;
    constraints: { metric: string; min_val?: number; max_val?: number }[];
  }) => apiFetch<RunDetail>("/runs", { method: "POST", body: JSON.stringify(payload) }),

  listRuns: () => apiFetch<RunSummary[]>("/runs"),

  getRun: (id: number) => apiFetch<RunDetail>(`/runs/${id}`),

  // Optimization
  startOptimize: (runId: number, knobs: { name: string; min_val: number; max_val: number }[]) =>
    apiFetch<{ message: string; run_id: number }>(`/runs/${runId}/optimize`, {
      method: "POST",
      body: JSON.stringify({ knobs }),
    }),

  getConfigurations: (runId: number) =>
    apiFetch<Configuration[]>(`/runs/${runId}/configurations`),

  // What-If prediction
  predict: (runId: number, knobs: Record<string, number>) =>
    apiFetch<PredictionResponse>(`/runs/${runId}/predict`, {
      method: "POST",
      body: JSON.stringify({ knobs }),
    }),
};
