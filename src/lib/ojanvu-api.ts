export const OJANVU_API = "https://api.ojanvu.com";

export type OjanvuDevice = {
  id: string;
  name: string;
  lab_name?: string;
  device_model?: string;
  max_qubits?: number;
  status?: string;
  optical_status?: string;
  native_gates?: string[];
  openqasm_versions?: string[];
  queue_paused?: boolean;
  qubits?: number;
};

export type OjanvuJob = {
  job_id?: string;
  id?: string;
  name?: string;
  status?: string;
  shots?: number;
  circuit?: string;
  counts?: Record<string, number> | null;
  result_data?: { counts?: Record<string, number> | null } | null;
  result?: { counts?: Record<string, number> | null } | null;
  error?: string | null;
  detail?: unknown;
  raw_result?: string | null;
  message?: string | null;
  target_device?: string | null;
  device_name?: string | null;
  execution_time?: number | null;
  created_at?: string | null;
  completed_at?: string | null;
  job_type?: string | null;
};

export type AccountSnapshot = {
  label: string;
  usedShots: number | null;
  quotaShots: number | null;
};

export class OjanvuError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function detailMessage(body: unknown, status: number): string {
  if (typeof body === "string" && body.trim()) return body;
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    if (typeof record.detail === "string") return record.detail;
    if (Array.isArray(record.detail)) {
      return record.detail
        .map((item) => {
          if (typeof item === "string") return item;
          if (item && typeof item === "object" && "msg" in item) return String((item as { msg: unknown }).msg);
          return JSON.stringify(item);
        })
        .join("; ");
    }
    if (typeof record.message === "string") return record.message;
    if (typeof record.error === "string") return record.error;
  }
  return `Hardware API returned HTTP ${status}`;
}

async function ojanvuFetch(path: string, apiKey: string | null, init: RequestInit = {}): Promise<unknown> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (apiKey) headers.set("X-API-Key", apiKey);
  const res = await fetch(`${OJANVU_API}${path}`, {
    ...init,
    headers,
    credentials: "omit",
  });
  const body = await parseBody(res);
  if (!res.ok) throw new OjanvuError(detailMessage(body, res.status), res.status);
  return body;
}

export async function fetchDevices(): Promise<OjanvuDevice[]> {
  const body = (await ojanvuFetch("/v1/devices", null)) as { devices?: OjanvuDevice[] } | OjanvuDevice[];
  if (Array.isArray(body)) return body;
  return body.devices ?? [];
}

export async function fetchAccount(apiKey: string): Promise<AccountSnapshot> {
  const body = (await ojanvuFetch("/v1/auth/me", apiKey)) as Record<string, unknown>;
  const user =
    body.user && typeof body.user === "object" ? (body.user as Record<string, unknown>) : body;
  const name = [user.organization, user.email, user.name, user.full_name].find(
    (value) => typeof value === "string" && value.trim(),
  );
  const used = numberOrNull(user.used_shots ?? user.total_shots);
  const quota = numberOrNull(user.quota_shots);
  const bonus = numberOrNull(user.bonus_shots) ?? 0;
  return {
    label: typeof name === "string" ? name : "API key accepted",
    usedShots: used,
    quotaShots: quota === null ? null : quota + bonus,
  };
}

function numberOrNull(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return null;
}

export async function submitCircuit(input: {
  apiKey: string;
  name: string;
  circuit: string;
  shots: number;
  deviceId: string | null;
}): Promise<OjanvuJob> {
  const payload: Record<string, unknown> = {
    name: input.name,
    circuit: input.circuit,
    shots: input.shots,
  };
  if (input.deviceId) payload.device_id = input.deviceId;
  const body = (await ojanvuFetch("/v1/jobs", input.apiKey, {
    method: "POST",
    body: JSON.stringify(payload),
  })) as OjanvuJob;
  return body;
}

export async function fetchJob(apiKey: string, jobId: string): Promise<OjanvuJob> {
  return (await ojanvuFetch(`/v1/jobs/${encodeURIComponent(jobId)}`, apiKey)) as OjanvuJob;
}

export async function listJobs(apiKey: string): Promise<OjanvuJob[]> {
  const body = (await ojanvuFetch("/v1/jobs?limit=20", apiKey)) as
    | OjanvuJob[]
    | { jobs?: OjanvuJob[] };
  if (Array.isArray(body)) return body;
  return body.jobs ?? [];
}

export function jobIdOf(job: OjanvuJob | null | undefined): string {
  return job?.job_id || job?.id || "";
}

export function jobStatus(job: OjanvuJob | null | undefined): string {
  return (job?.status || "").toUpperCase();
}

export function extractCounts(job: OjanvuJob | null | undefined): Record<string, number> | null {
  const candidates = [job?.counts, job?.result_data?.counts, job?.result?.counts];
  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) continue;
    const counts: Record<string, number> = {};
    for (const [state, value] of Object.entries(candidate)) {
      const count = typeof value === "number" ? value : Number(value);
      if (Number.isFinite(count)) counts[state] = count;
    }
    if (Object.keys(counts).length > 0) return counts;
  }
  return null;
}

export function jobError(job: OjanvuJob | null | undefined): string {
  if (!job) return "Hardware job failed.";
  if (typeof job.error === "string" && job.error.trim()) return job.error;
  if (typeof job.raw_result === "string" && job.raw_result.trim()) return job.raw_result;
  if (typeof job.message === "string" && job.message.trim()) return job.message;
  if (typeof job.detail === "string" && job.detail.trim()) return job.detail;
  return "Hardware reported a failed job without an error string.";
}
