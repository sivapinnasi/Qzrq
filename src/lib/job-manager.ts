export type NormalizedJobStatus =
  | "CREATED"
  | "VALIDATING"
  | "READY"
  | "SUBMITTED"
  | "QUEUED"
  | "RUNNING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED"
  | "TIMED_OUT";

export type ExecutionRecord = {
  executionId: string;
  providerId: string;
  providerJobId: string | null;
  backendId: string;
  circuitName: string;
  qasmSource: string;
  shots: number;
  status: NormalizedJobStatus;
  rawStatus: string | null;
  submittedAt: string;
  completedAt: string | null;
  counts: Record<string, number> | null;
  error: string | null;
};

export function normalizeProviderStatus(raw: string | null | undefined): NormalizedJobStatus {
  const s = (raw ?? "").trim().toLowerCase();
  if (s === "completed" || s === "done" || s === "succeeded") return "COMPLETED";
  if (s === "running" || s === "in_progress" || s === "executing") return "RUNNING";
  if (s === "queued" || s === "pending" || s === "validating") return "QUEUED";
  if (s === "cancelled" || s === "canceled") return "CANCELLED";
  if (s === "timed_out" || s === "timeout") return "TIMED_OUT";
  if (s === "failed" || s === "error") return "FAILED";
  return "SUBMITTED";
}

export function createExecutionRecord(input: {
  providerId: string;
  backendId: string;
  circuitName: string;
  qasmSource: string;
  shots: number;
}): ExecutionRecord {
  return {
    executionId: `exec-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    providerId: input.providerId,
    providerJobId: null,
    backendId: input.backendId,
    circuitName: input.circuitName,
    qasmSource: input.qasmSource,
    shots: input.shots,
    status: "CREATED",
    rawStatus: null,
    submittedAt: new Date().toISOString(),
    completedAt: null,
    counts: null,
    error: null,
  };
}
