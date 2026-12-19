import assert from "node:assert/strict";
import test from "node:test";
import { analyzeCircuitStatic, verifyCircuit } from "./circuit-analyzer.ts";
import { toCanonicalIR } from "./circuit-ir.ts";
import type { CircuitModel } from "./qasm.ts";

test("Static analyzer returns no errors for valid Bell-state IR", () => {
  const bell: CircuitModel = {
    nQubits: 2,
    nColumns: 4,
    ops: [
      { id: "1", gate: "h", qubits: [0], params: [], column: 0 },
      { id: "2", gate: "cx", qubits: [0, 1], params: [], column: 1 },
    ],
  };
  const diags = analyzeCircuitStatic(toCanonicalIR(bell));
  assert.equal(diags.length, 0);
});

test("Static analyzer detects out-of-range and duplicate qubits", () => {
  const invalid: CircuitModel = {
    nQubits: 2,
    nColumns: 4,
    ops: [
      { id: "1", gate: "h", qubits: [5], params: [], column: 0 },
      { id: "2", gate: "cx", qubits: [0, 0], params: [], column: 1 },
    ],
  };
  const diags = analyzeCircuitStatic(toCanonicalIR(invalid));
  assert.ok(diags.some((d) => d.code === "ERR_QUBIT_RANGE"));
  assert.ok(diags.some((d) => d.code === "ERR_DUPLICATE_QUBIT"));
});

test("verifyCircuit returns INCONCLUSIVE for unknown capability provenance", () => {
  const bell: CircuitModel = {
    nQubits: 2,
    nColumns: 4,
    ops: [{ id: "1", gate: "h", qubits: [0], params: [], column: 0 }],
  };
  const report = verifyCircuit(toCanonicalIR(bell), {
    providerId: "custom",
    backendId: "unknown-node",
    maxQubits: null,
    nativeGates: null,
    connectivity: null,
    maxShots: null,
    provenance: "unknown",
  });
  assert.equal(report.status, "INCONCLUSIVE");
});
