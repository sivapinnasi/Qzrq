import { analyzeCircuit } from "./circuit-ir.ts";
import { optimizeCircuit } from "./circuit-optimizer.ts";
import { emitQasm, newId, type CircuitModel, type CircuitOp } from "./qasm.ts";

export type BackendCapability = {
  providerId: string;
  backendId: string;
  maxQubits: number | null;
  nativeGates: string[] | null;
  connectivity: Array<[number, number]> | null;
  directed?: boolean;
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
  insertedSwaps: number;
  initialMapping: number[];
  finalMapping: number[];
  warnings: string[];
  unsupportedGates: string[];
  compiledModel: CircuitModel;
  qasm: string;
};

function findShortestPath(
  adj: Map<number, number[]>,
  start: number,
  goal: number,
): number[] | null {
  const queue: number[][] = [[start]];
  const visited = new Set<number>([start]);
  while (queue.length > 0) {
    const path = queue.shift()!;
    const node = path[path.length - 1]!;
    if (node === goal) return path;
    for (const next of adj.get(node) ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return null;
}

export function compileCircuit(
  model: CircuitModel,
  capability: BackendCapability,
): CompilationReport {
  const warnings: string[] = [];
  const unsupportedGates: string[] = [];
  const origStats = analyzeCircuit(model);

  const initialMapping = Array.from({ length: model.nQubits }, (_, i) => i);

  if (capability.maxQubits !== null && model.nQubits > capability.maxQubits) {
    return {
      success: false,
      providerId: capability.providerId,
      backendId: capability.backendId,
      originalGateCount: origStats.totalGates,
      finalGateCount: origStats.totalGates,
      originalDepth: origStats.depth,
      finalDepth: origStats.depth,
      insertedSwaps: 0,
      initialMapping,
      finalMapping: initialMapping,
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
      insertedSwaps: 0,
      initialMapping,
      finalMapping: initialMapping,
      warnings: [`Unsupported gates for ${capability.backendId}: ${[...new Set(unsupportedGates)].join(", ")}`],
      unsupportedGates: [...new Set(unsupportedGates)],
      compiledModel: model,
      qasm: emitQasm(model),
    };
  }

  // Topology-aware routing pass when connectivity is provided
  let routedOps = decomposedOps;
  let insertedSwaps = 0;
  const mapping = [...initialMapping];

  if (capability.connectivity) {
    const adj = new Map<number, number[]>();
    for (const [u, v] of capability.connectivity) {
      adj.set(u, [...(adj.get(u) ?? []), v]);
      if (!capability.directed) {
        adj.set(v, [...(adj.get(v) ?? []), u]);
      }
    }

    const nextOps: CircuitOp[] = [];
    let routeOffset = 0;
    for (const op of decomposedOps) {
      if (op.qubits.length !== 2) {
        nextOps.push({
          ...op,
          qubits: op.qubits.map((q) => mapping[q] ?? q),
          column: op.column + routeOffset,
        });
        continue;
      }

      const p0 = mapping[op.qubits[0]!]!;
      const p1 = mapping[op.qubits[1]!]!;
      if ((adj.get(p0) ?? []).includes(p1)) {
        nextOps.push({ ...op, qubits: [p0, p1], column: op.column + routeOffset });
        continue;
      }

      const path = findShortestPath(adj, p0, p1);
      if (!path || path.length < 2) {
        return {
          success: false,
          providerId: capability.providerId,
          backendId: capability.backendId,
          originalGateCount: origStats.totalGates,
          finalGateCount: origStats.totalGates,
          originalDepth: origStats.depth,
          finalDepth: origStats.depth,
          insertedSwaps,
          initialMapping,
          finalMapping: mapping,
          warnings: [`Disconnected coupling graph between q${p0} and q${p1}.`],
          unsupportedGates: [],
          compiledModel: model,
          qasm: emitQasm(model),
        };
      }

      for (let i = 0; i < path.length - 2; i++) {
        const u = path[i]!;
        const v = path[i + 1]!;
        const baseCol = op.column + routeOffset;
        if (!nativeSet || nativeSet.has("swap")) {
          nextOps.push({ id: newId(), gate: "swap", qubits: [u, v], params: [], column: baseCol });
          routeOffset += 1;
        } else {
          nextOps.push(
            { id: newId(), gate: "cx", qubits: [u, v], params: [], column: baseCol },
            { id: newId(), gate: "cx", qubits: [v, u], params: [], column: baseCol + 1 },
            { id: newId(), gate: "cx", qubits: [u, v], params: [], column: baseCol + 2 },
          );
          routeOffset += 3;
        }
        insertedSwaps += 1;
        // Swap logical-to-physical mapping entries for u and v
        const lu = mapping.indexOf(u);
        const lv = mapping.indexOf(v);
        if (lu !== -1 && lv !== -1) {
          mapping[lu] = v;
          mapping[lv] = u;
        }
      }
      const newP0 = mapping[op.qubits[0]!]!;
      nextOps.push({ ...op, qubits: [newP0, p1], column: op.column + routeOffset });
    }
    routedOps = nextOps;
  }

  const opt = optimizeCircuit({
    ...model,
    nColumns: Math.max(model.nColumns, ...routedOps.map((o) => o.column + 2), 6),
    ops: routedOps,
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
    insertedSwaps,
    initialMapping,
    finalMapping: mapping,
    warnings,
    unsupportedGates: [],
    compiledModel: opt.model,
    qasm: emitQasm(opt.model),
  };
}
