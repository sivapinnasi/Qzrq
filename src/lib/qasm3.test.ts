import assert from "node:assert/strict";
import test from "node:test";
import { detectQasmVersion, emitQasm3, parseQasm3 } from "./qasm3.ts";
import type { CircuitModel } from "./qasm.ts";

test("OpenQASM 3.0 version detection, emit, and parse round-trip", () => {
  const bell: CircuitModel = {
    nQubits: 2,
    nColumns: 4,
    ops: [
      { id: "1", gate: "h", qubits: [0], params: [], column: 0 },
      { id: "2", gate: "cx", qubits: [0, 1], params: [], column: 1 },
      { id: "3", gate: "measure", qubits: [0], params: [], column: 2 },
    ],
  };

  const qasm3 = emitQasm3(bell);
  assert.equal(detectQasmVersion(qasm3), "3.0");
  assert.ok(qasm3.includes("qubit[2] q;"));
  assert.ok(qasm3.includes("c[0] = measure q[0];"));

  const parsed = parseQasm3(qasm3);
  assert.equal(parsed.warnings.length, 0);
  assert.equal(parsed.model.nQubits, 2);
  assert.equal(parsed.model.ops.length, 3);
});

test("OpenQASM 3.0 parser reports line warning for unsupported statements", () => {
  const res = parseQasm3("OPENQASM 3.0;\nqubit[1] q;\nfor int i in [0:1] {}\n");
  assert.equal(res.warnings.length, 1);
  assert.ok(res.warnings[0]?.includes("Line 3"));
});
