import assert from "node:assert/strict";
import test from "node:test";
import {
  prepareHardwareExecution,
  transitionExecution,
} from "./hardware-execution-orchestrator.ts";
import type { ProviderTargetProfile } from "./multi-backend-compiler.ts";
import type { CircuitModel } from "./qasm.ts";

test("prepareHardwareExecution stops at AWAITING_APPROVAL and enforces valid transitions", () => {
  const bell: CircuitModel = {
    nQubits: 2,
    nColumns: 4,
    ops: [
      { id: "1", gate: "h", qubits: [0], params: [], column: 0 },
      { id: "2", gate: "cx", qubits: [0, 1], params: [], column: 1 },
    ],
  };
  const target: ProviderTargetProfile = {
    providerId: "ojanvu",
    backendId: "alpha",
    maxQubits: 336,
    nativeGates: ["h", "cx"],
    connectivity: null,
    maxShots: 10000,
    provenance: "api-verified",
  };

  const prepared = prepareHardwareExecution(bell, target, 1000);
  assert.equal(prepared.status, "AWAITING_APPROVAL");
  assert.ok(prepared.compilation?.success);

  const submitted = transitionExecution(
    transitionExecution(prepared, "SUBMITTING"),
    "SUBMITTED",
    "queued",
  );
  const completed = transitionExecution(submitted, "COMPLETED", "done");
  assert.equal(completed.status, "COMPLETED");

  assert.throws(() => transitionExecution(completed, "RUNNING"));
});
