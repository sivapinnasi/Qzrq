import type { CircuitModel, CircuitOp } from "@/lib/qasm";

type Complex = [number, number]; // [re, im]

function cMul(a: Complex, b: Complex): Complex {
  return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
}

function cAdd(a: Complex, b: Complex): Complex {
  return [a[0] + b[0], a[1] + b[1]];
}

function singleQubitMatrix(gate: string, params: number[]): [Complex, Complex, Complex, Complex] {
  const INV_SQRT2 = Math.SQRT1_2;
  const th = params[0] ?? 0;
  const ph = params[1] ?? 0;
  const lm = params[2] ?? 0;

  switch (gate) {
    case "h":
      return [
        [INV_SQRT2, 0],
        [INV_SQRT2, 0],
        [INV_SQRT2, 0],
        [-INV_SQRT2, 0],
      ];
    case "x":
      return [
        [0, 0],
        [1, 0],
        [1, 0],
        [0, 0],
      ];
    case "y":
      return [
        [0, 0],
        [0, -1],
        [0, 1],
        [0, 0],
      ];
    case "z":
      return [
        [1, 0],
        [0, 0],
        [0, 0],
        [-1, 0],
      ];
    case "s":
      return [
        [1, 0],
        [0, 0],
        [0, 0],
        [0, 1],
      ];
    case "sdg":
      return [
        [1, 0],
        [0, 0],
        [0, 0],
        [0, -1],
      ];
    case "t":
      return [
        [1, 0],
        [0, 0],
        [0, 0],
        [INV_SQRT2, INV_SQRT2],
      ];
    case "tdg":
      return [
        [1, 0],
        [0, 0],
        [0, 0],
        [INV_SQRT2, -INV_SQRT2],
      ];
    case "sx":
      return [
        [0.5, 0.5],
        [0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
      ];
    case "sxdg":
      return [
        [0.5, -0.5],
        [0.5, 0.5],
        [0.5, 0.5],
        [0.5, -0.5],
      ];
    case "rx": {
      const c = Math.cos(th / 2);
      const s = Math.sin(th / 2);
      return [
        [c, 0],
        [0, -s],
        [0, -s],
        [c, 0],
      ];
    }
    case "ry": {
      const c = Math.cos(th / 2);
      const s = Math.sin(th / 2);
      return [
        [c, 0],
        [-s, 0],
        [s, 0],
        [c, 0],
      ];
    }
    case "rz": {
      const c = Math.cos(th / 2);
      const s = Math.sin(th / 2);
      return [
        [c, -s],
        [0, 0],
        [0, 0],
        [c, s],
      ];
    }
    case "p":
    case "u1":
      return [
        [1, 0],
        [0, 0],
        [0, 0],
        [Math.cos(th), Math.sin(th)],
      ];
    case "u2":
      return [
        [INV_SQRT2, 0],
        [-INV_SQRT2 * Math.cos(ph), -INV_SQRT2 * Math.sin(ph)],
        [INV_SQRT2 * Math.cos(th), INV_SQRT2 * Math.sin(th)],
        [INV_SQRT2 * Math.cos(th + ph), INV_SQRT2 * Math.sin(th + ph)],
      ];
    case "u3": {
      const c = Math.cos(th / 2);
      const s = Math.sin(th / 2);
      return [
        [c, 0],
        [-s * Math.cos(lm), -s * Math.sin(lm)],
        [s * Math.cos(ph), s * Math.sin(ph)],
        [c * Math.cos(ph + lm), c * Math.sin(ph + lm)],
      ];
    }
    default:
      return [
        [1, 0],
        [0, 0],
        [0, 0],
        [1, 0],
      ];
  }
}

export function simulateCircuit(model: CircuitModel, shots = 1000): Record<string, number> {
  const n = Math.min(10, Math.max(1, model.nQubits));
  const dim = 1 << n;
  const state: Complex[] = Array.from({ length: dim }, (_, i) => (i === 0 ? [1, 0] : [0, 0]));

  const ops = [...model.ops].sort((a, b) => a.column - b.column);

  const apply1Q = (q: number, m: [Complex, Complex, Complex, Complex]) => {
    const bit = 1 << (n - 1 - q);
    for (let i = 0; i < dim; i++) {
      if ((i & bit) !== 0) continue;
      const j = i | bit;
      const a = state[i]!;
      const b = state[j]!;
      state[i] = cAdd(cMul(m[0], a), cMul(m[1], b));
      state[j] = cAdd(cMul(m[2], a), cMul(m[3], b));
    }
  };

  const applyControlled1Q = (ctrl: number, tgt: number, m: [Complex, Complex, Complex, Complex]) => {
    const cBit = 1 << (n - 1 - ctrl);
    const tBit = 1 << (n - 1 - tgt);
    for (let i = 0; i < dim; i++) {
      if ((i & cBit) === 0 || (i & tBit) !== 0) continue;
      const j = i | tBit;
      const a = state[i]!;
      const b = state[j]!;
      state[i] = cAdd(cMul(m[0], a), cMul(m[1], b));
      state[j] = cAdd(cMul(m[2], a), cMul(m[3], b));
    }
  };

  const applySwap = (q0: number, q1: number) => {
    const b0 = 1 << (n - 1 - q0);
    const b1 = 1 << (n - 1 - q1);
    for (let i = 0; i < dim; i++) {
      const v0 = (i & b0) !== 0;
      const v1 = (i & b1) !== 0;
      if (v0 && !v1) {
        const j = (i ^ b0) | b1;
        const tmp = state[i]!;
        state[i] = state[j]!;
        state[j] = tmp;
      }
    }
  };

  for (const op of ops) {
    if (op.gate === "measure" || op.gate === "id") continue;
    if (op.qubits.length === 1) {
      apply1Q(op.qubits[0]!, singleQubitMatrix(op.gate, op.params));
    } else if (op.qubits.length === 2) {
      const [q0, q1] = op.qubits as [number, number];
      if (op.gate === "cx") {
        applyControlled1Q(q0, q1, singleQubitMatrix("x", []));
      } else if (op.gate === "cz") {
        applyControlled1Q(q0, q1, singleQubitMatrix("z", []));
      } else if (op.gate === "swap") {
        applySwap(q0, q1);
      } else if (op.gate === "cp" || op.gate === "cu1") {
        applyControlled1Q(q0, q1, singleQubitMatrix("p", op.params));
      } else if (op.gate === "crz") {
        applyControlled1Q(q0, q1, singleQubitMatrix("rz", op.params));
      } else if (op.gate === "rzz") {
        const th = op.params[0] ?? 0;
        const b0 = 1 << (n - 1 - q0);
        const b1 = 1 << (n - 1 - q1);
        for (let i = 0; i < dim; i++) {
          const same = ((i & b0) !== 0) === ((i & b1) !== 0);
          const angle = same ? -th / 2 : th / 2;
          state[i] = cMul(state[i]!, [Math.cos(angle), Math.sin(angle)]);
        }
      }
    }
  }

  // Sample shots from probability distribution
  const probs = state.map(([re, im]) => re * re + im * im);
  const cdf: number[] = [];
  let acc = 0;
  for (const p of probs) {
    acc += p;
    cdf.push(acc);
  }

  const counts: Record<string, number> = {};
  for (let s = 0; s < shots; s++) {
    const r = Math.random() * acc;
    let idx = cdf.findIndex((c) => r <= c);
    if (idx < 0) idx = dim - 1;
    const bitstring = idx.toString(2).padStart(n, "0");
    counts[bitstring] = (counts[bitstring] ?? 0) + 1;
  }

  return counts;
}
