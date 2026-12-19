import type { CircuitModel, CircuitOp } from "@/lib/qasm";

const SELF_INVERSE_1Q = new Set(["h", "x", "y", "z"]);
const INVERSE_PAIRS: Record<string, string> = {
  s: "sdg",
  sdg: "s",
  t: "tdg",
  tdg: "t",
  sx: "sxdg",
  sxdg: "sx",
};
const MERGEABLE_ROTATIONS = new Set(["rx", "ry", "rz"]);

export type OptimizationResult = {
  model: CircuitModel;
  removedCount: number;
  mergedCount: number;
};

export function optimizeCircuit(model: CircuitModel): OptimizationResult {
  let removedCount = 0;
  let mergedCount = 0;

  // 1. Identity elimination
  const nonIdentity = model.ops.filter((op) => {
    if (op.gate === "id") {
      removedCount += 1;
      return false;
    }
    return true;
  });

  // Sort by column then qubit for deterministic pass
  const sorted = [...nonIdentity].sort(
    (a, b) => a.column - b.column || (a.qubits[0] ?? 0) - (b.qubits[0] ?? 0),
  );

  // 2. Adjacent 1Q inverse cancellation & rotation merging per qubit
  const result: CircuitOp[] = [];
  for (const op of sorted) {
    if (op.qubits.length !== 1) {
      result.push(op);
      continue;
    }

    const q = op.qubits[0]!;
    // Find the last operation touching qubit q
    let lastIdx = -1;
    for (let i = result.length - 1; i >= 0; i--) {
      if (result[i]!.qubits.includes(q)) {
        lastIdx = i;
        break;
      }
    }

    if (lastIdx === -1) {
      result.push(op);
      continue;
    }

    const prev = result[lastIdx]!;
    if (prev.qubits.length === 1 && prev.qubits[0] === q) {
      if (
        (SELF_INVERSE_1Q.has(op.gate) && prev.gate === op.gate) ||
        INVERSE_PAIRS[prev.gate] === op.gate
      ) {
        result.splice(lastIdx, 1);
        removedCount += 2;
        continue;
      }

      if (MERGEABLE_ROTATIONS.has(op.gate) && prev.gate === op.gate) {
        const summed = (prev.params[0] ?? 0) + (op.params[0] ?? 0);
        if (Math.abs(summed) < 1e-9) {
          result.splice(lastIdx, 1);
          removedCount += 2;
        } else {
          result[lastIdx] = { ...prev, params: [summed] };
          mergedCount += 1;
        }
        continue;
      }
    }

    result.push(op);
  }

  return {
    model: {
      ...model,
      ops: result,
    },
    removedCount,
    mergedCount,
  };
}
