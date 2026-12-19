import assert from "node:assert/strict";
import test from "node:test";
import { compileCircuit, type BackendCapability } from "./quantum-compiler.ts";
import type { CircuitModel } from "./qasm.ts";

const CX_H_BACKEND: BackendCapability = {
  providerId: "ojanvu",
  backendId: "test-backend",
  maxQubits: 4,
  nativeGates: ["h", "x", "rz", "cx"],
  connectivity: null,
  maxShots: 10000,
};

test("Compiler decomposes SWAP into 3 CX gates", () => {
  const model: CircuitModel = {
    nQubits: 2,
    nColumns: 4,
    ops: [{ id: "1", gate: "swap", qubits: [0, 1], params: [], column: 0 }],
  };

  const report = compileCircuit(model, CX_H_BACKEND);
  assert.equal(report.success, true);
  assert.equal(report.finalGateCount, 3);
  assert.ok(report.compiledModel.ops.every((op) => op.gate === "cx"));
});

test("Compiler decomposes CZ into H-CX-H", () => {
  const model: CircuitModel = {
    nQubits: 2,
    nColumns: 4,
    ops: [{ id: "1", gate: "cz", qubits: [0, 1], params: [], column: 0 }],
  };

  const report = compileCircuit(model, CX_H_BACKEND);
  assert.equal(report.success, true);
  assert.equal(report.finalGateCount, 3);
  assert.deepEqual(
    report.compiledModel.ops.map((o) => o.gate),
    ["h", "cx", "h"],
  );
});

test("Compiler rejects circuits exceeding backend maxQubits", () => {
  const model: CircuitModel = {
    nQubits: 8,
    nColumns: 4,
    ops: [{ id: "1", gate: "h", qubits: [0], params: [], column: 0 }],
  };

  const report = compileCircuit(model, CX_H_BACKEND);
  assert.equal(report.success, false);
  assert.ok(report.warnings[0]?.includes("8 qubits"));
});
