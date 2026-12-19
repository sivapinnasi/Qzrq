import { analyzeCircuit } from "./circuit-ir.ts";
import { optimizeCircuit } from "./circuit-optimizer.ts";
import { emitQasm, newId, type CircuitModel, type CircuitOp } from "./qasm.ts";

export type BackendCapability = {
  providerId: string;
  backendId: string;
  maxQubits: number | null;
  nativeGates: string[] | null;
  connectivity: Array<[number, number]> | null;
  maxShots: number | null;
};

export type CompilationReport = {
  success: boolean;
  providerId: string;
  backendId: string;
  originalGateCount: number;
  finalGateCount: number;
  originalDepth: number;
  finalDepth: number;
  warnings: string[];
  unsupportedGates: string[];
  compiledModel: CircuitModel;
  qasm: string;
};

export function compileCircuit(
  model: CircuitModel,
  capability: BackendCapability,
): CompilationReport {
  const warnings: string[] = [];
  const unsupportedGates: string[] = [];
  const origStats = analyzeCircuit(model);

  if (capability.maxQubits !== null && model.nQubits > capability.maxQubits) {
    return {
      success: false,
      providerId: capability.providerId,
      backendId: capability.backendId,
      originalGateCount: origStats.totalGates,
      finalGateCount: origStats.totalGates,
      originalDepth: origStats.depth,
      finalDepth: origStats.depth,
      warnings: [
        `Circuit requires ${model.nQubits} qubits, but ${capability.backendId} supports max ${capability.maxQubits}.`,
      ],
      unsupportedGates: [],
      compiledModel: model,
      qasm: emitQasm(model),
    };
  }

  const nativeSet = capability.nativeGates
    ? new Set(capability.nativeGates.map((g) => g.toLowerCase()))
    : null;

  // Gate decomposition pass
  const decomposedOps: CircuitOp[] = [];
  let colOffset = 0;

  for (const op of [...model.ops].sort((a, b) => a.column - b.column)) {
    const g = op.gate.toLowerCase();
    const isNative = !nativeSet || g === "measure" || nativeSet.has(g);

    if (isNative) {
      decomposedOps.push({ ...op, column: op.column + colOffset });
      continue;
    }

    if (g === "swap" && nativeSet.has("cx")) {
      const [a, b] = op.qubits as [number, number];
      const baseCol = op.column + colOffset;
      decomposedOps.push(
        { id: newId(), gate: "cx", qubits: [a, b], params: [], column: baseCol },
        { id: newId(), gate: "cx", qubits: [b, a], params: [], column: baseCol + 1 },
        { id: newId(), gate: "cx", qubits: [a, b], params: [], column: baseCol + 2 },
      );
      colOffset += 2;
      warnings.push(`Decomposed SWAP(q${a}, q${b}) into 3 CX gates.`);
      continue;
    }

    if (g === "cz" && nativeSet.has("cx") && nativeSet.has("h")) {
      const [c, t] = op.qubits as [number, number];
      const baseCol = op.column + colOffset;
      decomposedOps.push(
        { id: newId(), gate: "h", qubits: [t], params: [], column: baseCol },
        { id: newId(), gate: "cx", qubits: [c, t], params: [], column: baseCol + 1 },
        { id: newId(), gate: "h", qubits: [t], params: [], column: baseCol + 2 },
      );
      colOffset += 2;
      warnings.push(`Decomposed CZ(q${c}, q${t}) into H-CX-H.`);
      continue;
    }

    unsupportedGates.push(op.gate);
  }

  if (unsupportedGates.length > 0) {
    return {
      success: false,
      providerId: capability.providerId,
      backendId: capability.backendId,
      originalGateCount: origStats.totalGates,
      finalGateCount: origStats.totalGates,
      originalDepth: origStats.depth,
      finalDepth: origStats.depth,
      warnings: [`Unsupported gates for ${capability.backendId}: ${[...new Set(unsupportedGates)].join(", ")}`],
      unsupportedGates: [...new Set(unsupportedGates)],
      compiledModel: model,
      qasm: emitQasm(model),
    };
  }

  const opt = optimizeCircuit({
    ...model,
    nColumns: Math.max(model.nColumns, ...decomposedOps.map((o) => o.column + 2), 6),
    ops: decomposedOps,
  });

  const finalStats = analyzeCircuit(opt.model);

  return {
    success: true,
    providerId: capability.providerId,
    backendId: capability.backendId,
    originalGateCount: origStats.totalGates,
    finalGateCount: finalStats.totalGates,
    originalDepth: origStats.depth,
    finalDepth: finalStats.depth,
    warnings,
    unsupportedGates: [],
    compiledModel: opt.model,
    qasm: emitQasm(opt.model),
  };
}
