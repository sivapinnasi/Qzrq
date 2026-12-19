import { verifyCircuit, type CircuitVerificationReport } from "./circuit-analyzer.ts";
import { toCanonicalIR } from "./circuit-ir.ts";
import type { ProviderTargetProfile } from "./multi-backend-compiler.ts";
import { compileCircuit, type CompilationReport } from "./quantum-compiler.ts";
import type { CircuitModel } from "./qasm.ts";

export type OrchestratedStatus =
  | "CREATED"
  | "VALIDATING"
  | "COMPILING"
  | "AWAITING_APPROVAL"
  | "SUBMITTING"
  | "SUBMITTED"
  | "QUEUED"
  | "RUNNING"
  | "RETRIEVING"
  | "COMPLETED"
  | "FAILED"
  | "CANCEL_REQUESTED"
  | "CANCELLED"
  | "TIMED_OUT"
  | "UNKNOWN";

export const ALLOWED_TRANSITIONS: Record<OrchestratedStatus, OrchestratedStatus[]> = {
  CREATED: ["VALIDATING", "FAILED"],
  VALIDATING: ["COMPILING", "FAILED"],
  COMPILING: ["AWAITING_APPROVAL", "FAILED"],
  AWAITING_APPROVAL: ["SUBMITTING", "CANCELLED", "FAILED"],
  SUBMITTING: ["SUBMITTED", "FAILED", "UNKNOWN"],
  SUBMITTED: ["QUEUED", "RUNNING", "RETRIEVING", "COMPLETED", "FAILED", "CANCEL_REQUESTED", "TIMED_OUT", "UNKNOWN"],
  QUEUED: ["RUNNING", "RETRIEVING", "COMPLETED", "FAILED", "CANCEL_REQUESTED", "TIMED_OUT", "UNKNOWN"],
  RUNNING: ["RETRIEVING", "COMPLETED", "FAILED", "CANCEL_REQUESTED", "TIMED_OUT", "UNKNOWN"],
  RETRIEVING: ["COMPLETED", "FAILED", "TIMED_OUT"],
  CANCEL_REQUESTED: ["CANCELLED", "COMPLETED", "FAILED"],
  COMPLETED: [],
  FAILED: [],
  CANCELLED: [],
  TIMED_OUT: [],
  UNKNOWN: ["QUEUED", "RUNNING", "COMPLETED", "FAILED", "CANCELLED", "TIMED_OUT"],
};

export type OrchestratedExecution = {
  executionId: string;
  providerId: string;
  backendId: string;
  shots: number;
  status: OrchestratedStatus;
  rawStatus: string | null;
  statusHistory: Array<{ status: OrchestratedStatus; at: string }>;
  verification: CircuitVerificationReport | null;
  compilation: CompilationReport | null;
  error: string | null;
};

export function transitionExecution(
  exec: OrchestratedExecution,
  next: OrchestratedStatus,
  rawStatus?: string | null,
): OrchestratedExecution {
  const allowed = ALLOWED_TRANSITIONS[exec.status] ?? [];
  if (!allowed.includes(next)) {
    throw new Error(`Invalid execution transition: ${exec.status} -> ${next}`);
  }
  return {
    ...exec,
    status: next,
    rawStatus: rawStatus !== undefined ? rawStatus : exec.rawStatus,
    statusHistory: [...exec.statusHistory, { status: next, at: new Date().toISOString() }],
  };
}

export function prepareHardwareExecution(
  model: CircuitModel,
  target: ProviderTargetProfile,
  shots: number,
): OrchestratedExecution {
  let exec: OrchestratedExecution = {
    executionId: `orch-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    providerId: target.providerId,
    backendId: target.backendId,
    shots,
    status: "CREATED",
    rawStatus: null,
    statusHistory: [{ status: "CREATED", at: new Date().toISOString() }],
    verification: null,
    compilation: null,
    error: null,
  };

  exec = transitionExecution(exec, "VALIDATING");
  const verification = verifyCircuit(toCanonicalIR(model), target);
  if (verification.status === "INVALID") {
    return {
      ...transitionExecution(exec, "FAILED"),
      verification,
      error: verification.diagnostics[0]?.message ?? "Static verification failed.",
    };
  }

  exec = transitionExecution(exec, "COMPILING");
  const compilation = compileCircuit(model, target);
  if (!compilation.success) {
    return {
      ...transitionExecution(exec, "FAILED"),
      verification,
      compilation,
      error: compilation.warnings[0] ?? "Compilation failed.",
    };
  }

  return {
    ...transitionExecution(exec, "AWAITING_APPROVAL"),
    verification,
    compilation,
  };
}
