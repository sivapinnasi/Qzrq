export type GateArity = 1 | 2;

export type GateCategory =
  | "single"
  | "rotation"
  | "phase"
  | "controlled"
  | "multi"
  | "measurement";

export type GateColorStyle = {
  bg: string;
  text: string;
  border: string;
};

export type GateDef = {
  id: string;
  label: string;
  name: string;
  qasm: string;
  group: "clifford" | "rotation" | "entangle" | "readout";
  category: GateCategory;
  arity: GateArity;
  params: string[];
  blurb: string;
  /** Documented Planck 2 compiler / native name. */
  native: string;
  color: GateColorStyle;
};

const COLOR_BLUE: GateColorStyle = { bg: "#233C52", text: "#73C4FF", border: "#34597A" };
const COLOR_PURPLE: GateColorStyle = { bg: "#3B3155", text: "#C5A1FF", border: "#55477A" };
const COLOR_ORANGE: GateColorStyle = { bg: "#49331F", text: "#FFBD73", border: "#6E4D2F" };
const COLOR_GREEN: GateColorStyle = { bg: "#244437", text: "#73DCA6", border: "#366653" };
const COLOR_TEAL: GateColorStyle = { bg: "#21433F", text: "#73D9CA", border: "#32645E" };
const COLOR_GOLD: GateColorStyle = { bg: "#493D20", text: "#F4D16D", border: "#6E5C30" };
const COLOR_PINK: GateColorStyle = { bg: "#482B32", text: "#FF8C9D", border: "#6D414B" };
const COLOR_RED: GateColorStyle = { bg: "#482528", text: "#F06B6B", border: "#6E383D" };
const COLOR_CYAN: GateColorStyle = { bg: "#1D3B44", text: "#67E8F9", border: "#2C5966" };
const COLOR_GREY: GateColorStyle = { bg: "#232927", text: "#D1D9D4", border: "#3A4440" };
const COLOR_MUTED: GateColorStyle = { bg: "#1B2320", text: "#929D97", border: "#2B3530" };

export const GATE_CATALOG: GateDef[] = [
  // Single-qubit gates
  { id: "h", label: "H", name: "Hadamard", qasm: "h", group: "clifford", category: "single", arity: 1, params: [], blurb: "Creates equal superposition from |0⟩ or |1⟩", native: "h", color: COLOR_BLUE },
  { id: "x", label: "X", name: "Pauli-X", qasm: "x", group: "clifford", category: "single", arity: 1, params: [], blurb: "Quantum NOT gate (π rotation around X-axis)", native: "x", color: COLOR_PURPLE },
  { id: "y", label: "Y", name: "Pauli-Y", qasm: "y", group: "clifford", category: "single", arity: 1, params: [], blurb: "π rotation around Y-axis", native: "y", color: COLOR_ORANGE },
  { id: "z", label: "Z", name: "Pauli-Z", qasm: "z", group: "clifford", category: "single", arity: 1, params: [], blurb: "Phase flip (π rotation around Z-axis)", native: "z", color: COLOR_GREEN },
  { id: "sx", label: "√X", name: "Sqrt-X", qasm: "sx", group: "clifford", category: "single", arity: 1, params: [], blurb: "Square root of Pauli-X (π/2 X-rotation)", native: "sx", color: COLOR_PURPLE },
  { id: "sxdg", label: "√X†", name: "Sqrt-X†", qasm: "sxdg", group: "clifford", category: "single", arity: 1, params: [], blurb: "Inverse square root of Pauli-X", native: "sxdg", color: COLOR_PURPLE },
  { id: "id", label: "I", name: "Identity", qasm: "id", group: "clifford", category: "single", arity: 1, params: [], blurb: "Single-qubit idle / identity operation", native: "i", color: COLOR_MUTED },

  // Rotation gates
  { id: "rx", label: "RX", name: "X Rotation", qasm: "rx", group: "rotation", category: "rotation", arity: 1, params: ["θ"], blurb: "Parametric rotation around X-axis by angle θ", native: "rx", color: COLOR_BLUE },
  { id: "ry", label: "RY", name: "Y Rotation", qasm: "ry", group: "rotation", category: "rotation", arity: 1, params: ["θ"], blurb: "Parametric rotation around Y-axis by angle θ", native: "ry", color: COLOR_PURPLE },
  { id: "rz", label: "RZ", name: "Z Rotation", qasm: "rz", group: "rotation", category: "rotation", arity: 1, params: ["θ"], blurb: "Parametric rotation around Z-axis by angle θ", native: "rz", color: COLOR_GREEN },
  { id: "u1", label: "U1", name: "U1 Phase", qasm: "u1", group: "rotation", category: "rotation", arity: 1, params: ["λ"], blurb: "Single-parameter Z-axis phase gate", native: "u1", color: COLOR_ORANGE },
  { id: "u2", label: "U2", name: "U2 Gate", qasm: "u2", group: "rotation", category: "rotation", arity: 1, params: ["φ", "λ"], blurb: "Two-parameter single-qubit pulse gate", native: "u2", color: COLOR_ORANGE },
  { id: "u3", label: "U3", name: "U3 Gate", qasm: "u3", group: "rotation", category: "rotation", arity: 1, params: ["θ", "φ", "λ"], blurb: "Universal three-parameter single-qubit gate", native: "u3", color: COLOR_ORANGE },

  // Phase gates
  { id: "s", label: "S", name: "S Gate", qasm: "s", group: "clifford", category: "phase", arity: 1, params: [], blurb: "π/2 phase shift (√Z)", native: "s", color: COLOR_TEAL },
  { id: "sdg", label: "S†", name: "S Dagger", qasm: "sdg", group: "clifford", category: "phase", arity: 1, params: [], blurb: "−π/2 phase shift (inverse S)", native: "sdg", color: COLOR_TEAL },
  { id: "t", label: "T", name: "T Gate", qasm: "t", group: "clifford", category: "phase", arity: 1, params: [], blurb: "π/4 phase shift (√S)", native: "t", color: COLOR_GOLD },
  { id: "tdg", label: "T†", name: "T Dagger", qasm: "tdg", group: "clifford", category: "phase", arity: 1, params: [], blurb: "−π/4 phase shift (inverse T)", native: "tdg", color: COLOR_GOLD },
  { id: "p", label: "P", name: "Phase", qasm: "p", group: "rotation", category: "phase", arity: 1, params: ["λ"], blurb: "Parametric phase shift by angle λ", native: "p", color: COLOR_TEAL },

  // Controlled gates
  { id: "cx", label: "CX", name: "CNOT", qasm: "cx", group: "entangle", category: "controlled", arity: 2, params: [], blurb: "Controlled-X (flips target if control is |1⟩)", native: "cx", color: COLOR_PINK },
  { id: "cz", label: "CZ", name: "Controlled-Z", qasm: "cz", group: "entangle", category: "controlled", arity: 2, params: [], blurb: "Controlled-Z phase flip", native: "cz", color: COLOR_RED },
  { id: "cp", label: "CP", name: "Controlled-P", qasm: "cp", group: "entangle", category: "controlled", arity: 2, params: ["λ"], blurb: "Controlled phase shift by angle λ", native: "cp", color: COLOR_TEAL },
  { id: "cu1", label: "CU1", name: "Controlled-U1", qasm: "cu1", group: "entangle", category: "controlled", arity: 2, params: ["λ"], blurb: "Controlled U1 phase gate", native: "cu1", color: COLOR_ORANGE },
  { id: "crz", label: "CRZ", name: "Controlled-RZ", qasm: "crz", group: "entangle", category: "controlled", arity: 2, params: ["θ"], blurb: "Controlled Z-axis rotation by θ", native: "crz", color: COLOR_PURPLE },

  // Multi-qubit gates
  { id: "swap", label: "SWAP", name: "SWAP", qasm: "swap", group: "entangle", category: "multi", arity: 2, params: [], blurb: "Exchanges quantum states of two qubits", native: "swap", color: COLOR_CYAN },
  { id: "rzz", label: "RZZ", name: "ZZ Rotation", qasm: "rzz", group: "entangle", category: "multi", arity: 2, params: ["θ"], blurb: "Two-qubit ZZ Ising coupling rotation", native: "rzz", color: COLOR_GREEN },

  // Measurement gates
  { id: "measure", label: "M", name: "Measure", qasm: "measure", group: "readout", category: "measurement", arity: 1, params: [], blurb: "Computational basis measurement to classical bit", native: "measure", color: COLOR_GREY },
];

export const GATE_BY_ID: Record<string, GateDef> = Object.fromEntries(
  GATE_CATALOG.map((gate) => [gate.id, gate]),
);

export const CATEGORY_LABEL: Record<GateCategory, string> = {
  single: "Single-Qubit Gates",
  rotation: "Rotation Gates",
  phase: "Phase Gates",
  controlled: "Controlled Gates",
  multi: "Multi-Qubit Gates",
  measurement: "Measurement Gates",
};

export const GROUP_LABEL: Record<GateDef["group"], string> = {
  clifford: "Clifford",
  rotation: "Rotations",
  entangle: "Entangling",
  readout: "Readout",
};

export function defaultParams(gate: GateDef): number[] {
  if (gate.id === "u2") return [0, Math.PI];
  if (gate.id === "u3") return [Math.PI / 2, 0, Math.PI];
  return gate.params.map(() => Math.PI / 2);
}

export function formatAngle(rad: number): string {
  const k = rad / Math.PI;
  const snaps: Array<[number, string]> = [
    [0, "0"],
    [0.25, "π/4"],
    [0.5, "π/2"],
    [0.75, "3π/4"],
    [1, "π"],
    [1.5, "3π/2"],
    [2, "2π"],
    [-0.25, "−π/4"],
    [-0.5, "−π/2"],
    [-1, "−π"],
    [-1.5, "−3π/2"],
    [-2, "−2π"],
  ];
  for (const [value, label] of snaps) {
    if (Math.abs(k - value) < 0.02) return label;
  }
  return rad.toFixed(3);
}

export function isNative(gate: GateDef, nativeGates: string[] | null): boolean {
  if (!nativeGates) return false;
  const names = new Set(nativeGates.map((name) => name.toLowerCase()));
  return names.has(gate.native) || names.has(gate.qasm);
}
