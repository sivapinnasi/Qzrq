import type { CircuitModel } from "@/lib/qasm";

export type CanonicalIROp = {
  id: string;
  gate: string;
  controls: number[];
  targets: number[];
  params: number[];
  column: number;
  isMeasurement: boolean;
};

export type CanonicalCircuitIR = {
  version: "1.0.0";
  qregs: Array<{ name: string; size: number }>;
  cregs: Array<{ name: string; size: number }>;
  ops: CanonicalIROp[];
  metadata: {
    createdAt: string;
    source: "qzrq-bench";
  };
};

export type CircuitAnalysis = {
  qubits: number;
  classicalBits: number;
  totalGates: number;
  depth: number;
  twoQubitGates: number;
  measurements: number;
  parameterizedGates: number;
};

export function toCanonicalIR(model: CircuitModel): CanonicalCircuitIR {
  const ops: CanonicalIROp[] = model.ops.map((op) => {
    const isTwoQubit = op.qubits.length === 2;
    const isControlled = isTwoQubit && op.gate !== "swap" && op.gate !== "rzz";
    return {
      id: op.id,
      gate: op.gate,
      controls: isControlled ? [op.qubits[0]!] : [],
      targets: isControlled ? [op.qubits[1]!] : [...op.qubits],
      params: [...op.params],
      column: op.column,
      isMeasurement: op.gate === "measure",
    };
  });

  return {
    version: "1.0.0",
    qregs: [{ name: "q", size: model.nQubits }],
    cregs: [{ name: "c", size: model.nQubits }],
    ops,
    metadata: {
      createdAt: new Date().toISOString(),
      source: "qzrq-bench",
    },
  };
}

export function validateCanonicalIR(ir: CanonicalCircuitIR): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const totalQubits = ir.qregs.reduce((sum, r) => sum + r.size, 0);
  if (totalQubits < 1) errors.push("Circuit must have at least 1 qubit.");

  for (const op of ir.ops) {
    const allQ = [...op.controls, ...op.targets];
    if (allQ.some((q) => q < 0 || q >= totalQubits)) {
      errors.push(`Operation ${op.id} (${op.gate}) references out-of-range qubit.`);
    }
    if (new Set(allQ).size !== allQ.length) {
      errors.push(`Operation ${op.id} (${op.gate}) has duplicate qubit indices.`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function analyzeCircuit(model: CircuitModel): CircuitAnalysis {
  const depth = model.ops.length ? Math.max(...model.ops.map((o) => o.column)) + 1 : 0;
  return {
    qubits: model.nQubits,
    classicalBits: model.nQubits,
    totalGates: model.ops.length,
    depth,
    twoQubitGates: model.ops.filter((o) => o.qubits.length === 2).length,
    measurements: model.ops.filter((o) => o.gate === "measure").length,
    parameterizedGates: model.ops.filter((o) => o.params.length > 0).length,
  };
}
