import {
  compileCircuit,
  type BackendCapability,
  type CompilationReport,
} from "./quantum-compiler.ts";
import type { CircuitModel } from "./qasm.ts";

export type CapabilityProvenance = "declared" | "api-verified" | "live-verified" | "unknown";

export type ProviderTargetProfile = BackendCapability & {
  provenance: CapabilityProvenance;
};

export type MultiBackendCompilationResult = {
  targetCount: number;
  compatibleCount: number;
  reports: Array<{
    provenance: CapabilityProvenance;
    report: CompilationReport;
  }>;
};

export function compileMultiBackend(
  model: CircuitModel,
  targets: ProviderTargetProfile[],
): MultiBackendCompilationResult {
  const reports = targets.map((target) => ({
    provenance: target.provenance,
    report: compileCircuit(model, target),
  }));

  return {
    targetCount: targets.length,
    compatibleCount: reports.filter((r) => r.report.success).length,
    reports,
  };
}
