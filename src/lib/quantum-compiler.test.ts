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

test("Compiler routes non-adjacent CX on linear coupling map and rejects disconnected graphs", () => {
  const linearBackend: BackendCapability = {
    providerId: "ibm",
    backendId: "linear-3q",
    maxQubits: 3,
    nativeGates: ["h", "cx"],
    connectivity: [
      [0, 1],
      [1, 2],
    ],
    maxShots: 1000,
  };

  const model: CircuitModel = {
    nQubits: 3,
    nColumns: 4,
    ops: [{ id: "1", gate: "cx", qubits: [0, 2], params: [], column: 0 }],
  };

  const routed = compileCircuit(model, linearBackend);
  assert.equal(routed.success, true);
  assert.equal(routed.insertedSwaps, 1);

  const disconnectedBackend: BackendCapability = {
    ...linearBackend,
    connectivity: [[0, 1]],
  };
  const failed = compileCircuit(model, disconnectedBackend);
  assert.equal(failed.success, false);
  assert.ok(failed.warnings[0]?.includes("Disconnected"));
});

test("Compiler output is deterministic and preserves mapping bijection", () => {
  const backend: BackendCapability = {
    providerId: "ibm",
    backendId: "linear-3q",
    maxQubits: 3,
    nativeGates: ["h", "cx", "swap"],
    connectivity: [
      [0, 1],
      [1, 2],
    ],
    maxShots: 1000,
  };
  const model: CircuitModel = {
    nQubits: 3,
    nColumns: 4,
    ops: [{ id: "1", gate: "cx", qubits: [0, 2], params: [], column: 0 }],
  };
  const r1 = compileCircuit(model, backend);
  const r2 = compileCircuit(model, backend);
  assert.equal(r1.qasm, r2.qasm);
  assert.deepEqual(r1.finalMapping, r2.finalMapping);
  assert.equal(new Set(r1.finalMapping).size, 3);
});
