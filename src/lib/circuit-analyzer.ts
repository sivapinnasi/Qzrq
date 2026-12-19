import type { CanonicalCircuitIR } from "./circuit-ir.ts";
import type { CapabilityProvenance, ProviderTargetProfile } from "./multi-backend-compiler.ts";
import type { BackendCapability } from "./quantum-compiler.ts";

export type VerificationStatus = "VALID" | "VALID_WITH_WARNINGS" | "INVALID" | "INCONCLUSIVE";

export type CircuitVerificationReport = {
  status: VerificationStatus;
  errorCount: number;
  warningCount: number;
  infoCount: number;
  provenance: CapabilityProvenance | null;
  diagnostics: CircuitDiagnostic[];
};

export type DiagnosticSeverity = "ERROR" | "WARNING" | "INFO";

export type CircuitDiagnostic = {
  code: string;
  severity: DiagnosticSeverity;
  message: string;
  opId?: string;
  remediation: string;
};

export function analyzeCircuitStatic(
  ir: CanonicalCircuitIR,
  capability?: BackendCapability,
): CircuitDiagnostic[] {
  const diagnostics: CircuitDiagnostic[] = [];
  const totalQubits = ir.qregs.reduce((s, r) => s + r.size, 0);

  if (totalQubits < 1) {
    diagnostics.push({
      code: "ERR_EMPTY_QREG",
      severity: "ERROR",
      message: "Circuit must declare at least 1 qubit.",
      remediation: "Add at least one qubit to the circuit register.",
    });
  }

  const nativeSet = capability?.nativeGates
    ? new Set(capability.nativeGates.map((g) => g.toLowerCase()))
    : null;

  if (capability && !nativeSet) {
    diagnostics.push({
      code: "INFO_UNKNOWN_CAPABILITIES",
      severity: "INFO",
      message: `Backend ${capability.backendId} does not expose a native gate list.`,
      remediation: "Verify supported gates in provider documentation before submission.",
    });
  }

  for (const op of ir.ops) {
    const allQ = [...op.controls, ...op.targets];

    if (allQ.some((q) => q < 0 || q >= totalQubits)) {
      diagnostics.push({
        code: "ERR_QUBIT_RANGE",
        severity: "ERROR",
        message: `Operation ${op.gate} (${op.id}) references out-of-range qubit.`,
        opId: op.id,
        remediation: `Use qubit indices between 0 and ${Math.max(0, totalQubits - 1)}.`,
      });
    }

    if (new Set(allQ).size !== allQ.length) {
      diagnostics.push({
        code: "ERR_DUPLICATE_QUBIT",
        severity: "ERROR",
        message: `Operation ${op.gate} (${op.id}) has duplicate control/target qubits.`,
        opId: op.id,
        remediation: "Assign distinct qubits to control and target operands.",
      });
    }

    if (op.params.some((p) => !Number.isFinite(p))) {
      diagnostics.push({
        code: "ERR_INVALID_PARAM",
        severity: "ERROR",
        message: `Operation ${op.gate} (${op.id}) has non-finite parameter.`,
        opId: op.id,
        remediation: "Provide finite numeric angle values in radians.",
      });
    }

    if (nativeSet && !op.isMeasurement && !nativeSet.has(op.gate.toLowerCase())) {
      diagnostics.push({
        code: "WARN_NON_NATIVE_GATE",
        severity: "WARNING",
        message: `Gate ${op.gate} (${op.id}) is not in ${capability!.backendId} native gate set.`,
        opId: op.id,
        remediation: "Compile the circuit for the target backend before submission.",
      });
    }
  }

  return diagnostics;
}

export function verifyCircuit(
  ir: CanonicalCircuitIR,
  target?: ProviderTargetProfile,
): CircuitVerificationReport {
  const diagnostics = analyzeCircuitStatic(ir, target);
  const errorCount = diagnostics.filter((d) => d.severity === "ERROR").length;
  const warningCount = diagnostics.filter((d) => d.severity === "WARNING").length;
  const infoCount = diagnostics.filter((d) => d.severity === "INFO").length;

  let status: VerificationStatus = "VALID";
  if (errorCount > 0) {
    status = "INVALID";
  } else if (target && (target.provenance === "unknown" || !target.nativeGates)) {
    status = "INCONCLUSIVE";
  } else if (warningCount > 0) {
    status = "VALID_WITH_WARNINGS";
  }

  return {
    status,
    errorCount,
    warningCount,
    infoCount,
    provenance: target?.provenance ?? null,
    diagnostics,
  };
}
