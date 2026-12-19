import { GATE_BY_ID, defaultParams, type GateDef } from "@/lib/gates";

export type CircuitOp = {
  id: string;
  gate: string;
  qubits: number[];
  params: number[];
  column: number;
};

export type CircuitModel = {
  nQubits: number;
  nColumns: number;
  ops: CircuitOp[];
};

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `op-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function num(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const rounded = Math.round(value * 1e6) / 1e6;
  return String(rounded);
}

export function emitQasm(model: CircuitModel): string {
  const n = Math.max(1, model.nQubits);
  const lines = [
    "OPENQASM 2.0;",
    'include "qelib1.inc";',
    `qreg q[${n}];`,
    `creg c[${n}];`,
  ];
  const ordered = [...model.ops].sort((a, b) => a.column - b.column || a.qubits[0]! - b.qubits[0]!);
  for (const op of ordered) {
    const gate = GATE_BY_ID[op.gate];
    if (!gate) continue;
    if (gate.id === "measure") {
      const q = op.qubits[0] ?? 0;
      lines.push(`measure q[${q}] -> c[${q}];`);
      continue;
    }
    const args = op.qubits.map((q) => `q[${q}]`).join(", ");
    if (gate.params.length > 0) {
      const params = (op.params.length ? op.params : defaultParams(gate)).map(num).join(", ");
      lines.push(`${gate.qasm}(${params}) ${args};`);
    } else {
      lines.push(`${gate.qasm} ${args};`);
    }
  }
  return `${lines.join("\n")}\n`;
}

export type ParseResult = {
  model: CircuitModel;
  warnings: string[];
};

function stripComments(source: string): string {
  return source
    .split("\n")
    .map((line) => line.replace(/\/\/.*$/, ""))
    .join("\n");
}

function schedule(ops: Omit<CircuitOp, "column">[], nQubits: number): CircuitModel {
  const last = new Array(nQubits).fill(-1);
  const placed: CircuitOp[] = [];
  for (const op of ops) {
    const col = Math.max(-1, ...op.qubits.map((q) => last[q] ?? -1)) + 1;
    placed.push({ ...op, column: col });
    for (const q of op.qubits) last[q] = col;
  }
  const maxCol = placed.reduce((m, op) => Math.max(m, op.column), 0);
  return {
    nQubits,
    nColumns: Math.max(6, maxCol + 2),
    ops: placed,
  };
}

export function parseQasm(source: string): ParseResult {
  const warnings: string[] = [];
  const text = stripComments(source);
  let nQubits = 0;
  const qreg = text.match(/qreg\s+q\s*\[\s*(\d+)\s*\]/i);
  if (qreg) nQubits = Number(qreg[1]);

  const statements = text
    .split(";")
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const raw: Omit<CircuitOp, "column">[] = [];

  for (const statement of statements) {
    if (/^(OPENQASM|include|qreg|creg|gate|barrier)\b/i.test(statement)) continue;

    const measureAll = statement.match(/^measure\s+q\s*->\s*c$/i);
    if (measureAll) {
      const count = Math.max(nQubits, 1);
      for (let q = 0; q < count; q += 1) {
        raw.push({ id: newId(), gate: "measure", qubits: [q], params: [] });
      }
      continue;
    }

    const measureOne = statement.match(/^measure\s+q\[(\d+)\]\s*->\s*c\[(\d+)\]$/i);
    if (measureOne) {
      const q = Number(measureOne[1]);
      nQubits = Math.max(nQubits, q + 1);
      raw.push({ id: newId(), gate: "measure", qubits: [q], params: [] });
      continue;
    }

    const call = statement.match(/^([A-Za-z_][\w]*)\s*(?:\(([^)]*)\))?\s+(q\[\d+\](?:\s*,\s*q\[\d+\])*)$/);
    if (!call) {
      warnings.push(`Skipped: ${statement}`);
      continue;
    }
    const name = call[1]!.toLowerCase();
    const gate: GateDef | undefined =
      GATE_BY_ID[name] ??
      Object.values(GATE_BY_ID).find((item) => item.qasm === name || item.native === name);
    if (!gate || gate.id === "measure") {
      warnings.push(`Unsupported gate: ${name}`);
      continue;
    }
    const qubits = [...call[3]!.matchAll(/q\[(\d+)\]/g)].map((match) => Number(match[1]));
    if (qubits.length !== gate.arity) {
      warnings.push(`${name} needs ${gate.arity} qubit${gate.arity === 1 ? "" : "s"}`);
      continue;
    }
    const params = call[2]
      ? call[2]
          .split(",")
          .map((part) => Number(part.trim()))
          .filter((value) => Number.isFinite(value))
      : defaultParams(gate);
    nQubits = Math.max(nQubits, ...qubits.map((q) => q + 1));
    raw.push({
      id: newId(),
      gate: gate.id,
      qubits,
      params: params.length === gate.params.length ? params : defaultParams(gate),
    });
  }

  if (nQubits < 1) nQubits = 2;
  if (nQubits > 16) {
    warnings.push("Composer shows the first 16 qubits. The full OpenQASM can still be submitted as text.");
    nQubits = 16;
  }
  return { model: schedule(raw, nQubits), warnings };
}

export function qubitBusy(model: CircuitModel, column: number, qubit: number, ignoreId?: string): boolean {
  return model.ops.some(
    (op) => op.column === column && op.id !== ignoreId && op.qubits.includes(qubit),
  );
}

export const TEMPLATES: Array<{ id: string; name: string; blurb: string; model: CircuitModel }> = [
  {
    id: "bell",
    name: "Bell pair",
    blurb: "H · CX · measure",
    model: {
      nQubits: 2,
      nColumns: 6,
      ops: [
        { id: "bell-h", gate: "h", qubits: [0], params: [], column: 0 },
        { id: "bell-cx", gate: "cx", qubits: [0, 1], params: [], column: 1 },
        { id: "bell-m0", gate: "measure", qubits: [0], params: [], column: 2 },
        { id: "bell-m1", gate: "measure", qubits: [1], params: [], column: 2 },
      ],
    },
  },
  {
    id: "ghz3",
    name: "GHZ-3",
    blurb: "Three-qubit GHZ",
    model: {
      nQubits: 3,
      nColumns: 7,
      ops: [
        { id: "ghz-h", gate: "h", qubits: [0], params: [], column: 0 },
        { id: "ghz-cx1", gate: "cx", qubits: [0, 1], params: [], column: 1 },
        { id: "ghz-cx2", gate: "cx", qubits: [0, 2], params: [], column: 2 },
        { id: "ghz-m0", gate: "measure", qubits: [0], params: [], column: 3 },
        { id: "ghz-m1", gate: "measure", qubits: [1], params: [], column: 3 },
        { id: "ghz-m2", gate: "measure", qubits: [2], params: [], column: 3 },
      ],
    },
  },
  {
    id: "ramsey",
    name: "Ramsey",
    blurb: "H · Rz(π/2) · H",
    model: {
      nQubits: 1,
      nColumns: 6,
      ops: [
        { id: "ram-h1", gate: "h", qubits: [0], params: [], column: 0 },
        { id: "ram-rz", gate: "rz", qubits: [0], params: [Math.PI / 2], column: 1 },
        { id: "ram-h2", gate: "h", qubits: [0], params: [], column: 2 },
        { id: "ram-m", gate: "measure", qubits: [0], params: [], column: 3 },
      ],
    },
  },
  {
    id: "plus",
    name: "Plus state",
    blurb: "Single H and readout",
    model: {
      nQubits: 1,
      nColumns: 6,
      ops: [
        { id: "plus-h", gate: "h", qubits: [0], params: [], column: 0 },
        { id: "plus-m", gate: "measure", qubits: [0], params: [], column: 1 },
      ],
    },
  },
  {
    id: "echo",
    name: "CX echo",
    blurb: "CX twice, then measure",
    model: {
      nQubits: 2,
      nColumns: 6,
      ops: [
        { id: "echo-1", gate: "cx", qubits: [0, 1], params: [], column: 0 },
        { id: "echo-2", gate: "cx", qubits: [0, 1], params: [], column: 1 },
        { id: "echo-m0", gate: "measure", qubits: [0], params: [], column: 2 },
        { id: "echo-m1", gate: "measure", qubits: [1], params: [], column: 2 },
      ],
    },
  },
];

export const DEFAULT_MODEL = TEMPLATES[1]!.model;
