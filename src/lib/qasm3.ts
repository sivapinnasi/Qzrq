import { GATE_BY_ID, defaultParams } from "./gates.ts";
import { newId, type CircuitModel, type CircuitOp, type ParseResult } from "./qasm.ts";

export type QasmVersion = "2.0" | "3.0" | "unknown";

export function detectQasmVersion(source: string): QasmVersion {
  const m = source.match(/OPENQASM\s+([0-9]+(?:\.[0-9]+)?)\s*;/i);
  if (!m) return "unknown";
  if (m[1]!.startsWith("3")) return "3.0";
  if (m[1]!.startsWith("2")) return "2.0";
  return "unknown";
}

export function emitQasm3(model: CircuitModel): string {
  const n = Math.max(1, model.nQubits);
  const lines = [
    "OPENQASM 3.0;",
    'include "stdgates.inc";',
    `qubit[${n}] q;`,
    `bit[${n}] c;`,
  ];
  const ordered = [...model.ops].sort(
    (a, b) => a.column - b.column || (a.qubits[0] ?? 0) - (b.qubits[0] ?? 0),
  );
  for (const op of ordered) {
    const gate = GATE_BY_ID[op.gate];
    if (!gate) continue;
    if (gate.id === "measure") {
      const q = op.qubits[0] ?? 0;
      lines.push(`c[${q}] = measure q[${q}];`);
      continue;
    }
    const args = op.qubits.map((q) => `q[${q}]`).join(", ");
    if (gate.params.length > 0) {
      const params = (op.params.length ? op.params : defaultParams(gate)).join(", ");
      lines.push(`${gate.qasm}(${params}) ${args};`);
    } else {
      lines.push(`${gate.qasm} ${args};`);
    }
  }
  return `${lines.join("\n")}\n`;
}

export function parseQasm3(source: string): ParseResult {
  const warnings: string[] = [];
  const lines = source.split("\n");
  let nQubits = 0;

  const qDecl = source.match(/qubit\s*\[\s*(\d+)\s*\]\s*q/i);
  if (qDecl) nQubits = Number(qDecl[1]);

  const ops: CircuitOp[] = [];
  const lastCol = new Map<number, number>();

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx]!.replace(/\/\/.*$/, "").trim();
    if (!line || /^(OPENQASM|include|qubit|bit|qreg|creg)\b/i.test(line)) continue;

    const meas = line.match(/^c\[(\d+)\]\s*=\s*measure\s+q\[(\d+)\]\s*;?$/i);
    if (meas) {
      const q = Number(meas[2]);
      const col = (lastCol.get(q) ?? -1) + 1;
      lastCol.set(q, col);
      nQubits = Math.max(nQubits, q + 1);
      ops.push({ id: newId(), gate: "measure", qubits: [q], params: [], column: col });
      continue;
    }

    const gateMatch = line.match(/^([a-zA-Z_]\w*)(?:\(([^)]*)\))?\s+([^;]+);?$/);
    if (gateMatch) {
      const gName = gateMatch[1]!.toLowerCase();
      const gateDef = GATE_BY_ID[gName];
      const qubits = [...gateMatch[3]!.matchAll(/q\[(\d+)\]/gi)].map((m) => Number(m[1]));
      if (gateDef && qubits.length === gateDef.arity) {
        const params = gateMatch[2]
          ? gateMatch[2].split(",").map((p) => Number(p.trim())).filter(Number.isFinite)
          : [];
        const col = Math.max(-1, ...qubits.map((q) => lastCol.get(q) ?? -1)) + 1;
        for (const q of qubits) {
          lastCol.set(q, col);
          nQubits = Math.max(nQubits, q + 1);
        }
        ops.push({ id: newId(), gate: gateDef.id, qubits, params, column: col });
        continue;
      }
    }

    warnings.push(`Line ${idx + 1}: Unsupported OpenQASM 3.0 statement "${line}"`);
  }

  const maxCol = ops.reduce((m, o) => Math.max(m, o.column), 0);
  return {
    model: {
      nQubits: Math.max(1, nQubits),
      nColumns: Math.max(6, maxCol + 2),
      ops,
    },
    warnings,
  };
}
