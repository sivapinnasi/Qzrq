import assert from "node:assert/strict";
import test from "node:test";
import {
  compileMultiBackend,
  type ProviderTargetProfile,
} from "./multi-backend-compiler.ts";
import type { CircuitModel } from "./qasm.ts";

test("Synthetic fixture: compileMultiBackend compiles across multiple provider targets", () => {
  const bell: CircuitModel = {
    nQubits: 2,
    nColumns: 4,
    ops: [
      { id: "1", gate: "h", qubits: [0], params: [], column: 0 },
      { id: "2", gate: "cx", qubits: [0, 1], params: [], column: 1 },
    ],
  };

  const targets: ProviderTargetProfile[] = [
    {
      providerId: "ojanvu",
      backendId: "alpha",
      maxQubits: 336,
      nativeGates: ["h", "cx"],
      connectivity: null,
      maxShots: 10000,
      provenance: "api-verified",
    },
    {
      providerId: "ibm",
      backendId: "small-1q",
      maxQubits: 1,
      nativeGates: ["h"],
      connectivity: null,
      maxShots: 4000,
      provenance: "declared",
    },
  ];

  const res = compileMultiBackend(bell, targets);
  assert.equal(res.targetCount, 2);
  assert.equal(res.compatibleCount, 1);
  assert.equal(res.reports[0]?.report.success, true);
  assert.equal(res.reports[1]?.report.success, false);
});
