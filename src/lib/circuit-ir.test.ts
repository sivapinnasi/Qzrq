import assert from "node:assert/strict";
import test from "node:test";
import { analyzeCircuit, toCanonicalIR, validateCanonicalIR } from "./circuit-ir.ts";
import { optimizeCircuit } from "./circuit-optimizer.ts";
import type { CircuitModel } from "./qasm.ts";

test("Canonical IR validates Bell state", () => {
  const bell: CircuitModel = {
    nQubits: 2,
    nColumns: 4,
    ops: [
      { id: "1", gate: "h", qubits: [0], params: [], column: 0 },
      { id: "2", gate: "cx", qubits: [0, 1], params: [], column: 1 },
    ],
  };

  const ir = toCanonicalIR(bell);
  const validation = validateCanonicalIR(ir);
  assert.equal(validation.valid, true);
  assert.equal(ir.ops[1]?.controls[0], 0);
  assert.equal(ir.ops[1]?.targets[0], 1);

  const stats = analyzeCircuit(bell);
  assert.equal(stats.qubits, 2);
  assert.equal(stats.totalGates, 2);
  assert.equal(stats.twoQubitGates, 1);
  assert.equal(stats.depth, 2);
});

test("Optimizer removes identity, cancels H-H, and merges RZ rotations", () => {
  const model: CircuitModel = {
    nQubits: 1,
    nColumns: 6,
    ops: [
      { id: "1", gate: "id", qubits: [0], params: [], column: 0 },
      { id: "2", gate: "h", qubits: [0], params: [], column: 1 },
      { id: "3", gate: "h", qubits: [0], params: [], column: 2 },
      { id: "4", gate: "rz", qubits: [0], params: [Math.PI / 4], column: 3 },
      { id: "5", gate: "rz", qubits: [0], params: [Math.PI / 4], column: 4 },
    ],
  };

  const opt = optimizeCircuit(model);
  assert.equal(opt.removedCount, 3);
  assert.equal(opt.mergedCount, 1);
  assert.equal(opt.model.ops.length, 1);
  assert.equal(opt.model.ops[0]?.gate, "rz");
  assert.ok(Math.abs((opt.model.ops[0]?.params[0] ?? 0) - Math.PI / 2) < 1e-9);
});
