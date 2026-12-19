import assert from "node:assert/strict";
import test from "node:test";
import {
  compareExperiments,
  createCircuitRevision,
  createExperiment,
  createProject,
} from "./research-workspace.ts";

test("Research workspace creates projects, revisions, and compares experiments", () => {
  const proj = createProject("Bell Study", "Compare Bell state across backends");
  assert.equal(proj.status, "active");

  const rev = createCircuitRevision({
    qasmSource: "OPENQASM 2.0;\nqreg q[2];\n",
    circuitHash: "abc123",
    qubits: 2,
    gateCount: 2,
  });

  const expA = createExperiment({
    projectId: proj.id,
    name: "Run 1",
    revision: rev,
    provider: "ojanvu",
    backend: "alpha",
    shots: 100,
    jobId: "oj_job_1",
    counts: { "00": 40, "11": 60 },
  });

  const expB = createExperiment({
    projectId: proj.id,
    name: "Run 2",
    revision: rev,
    provider: "ojanvu",
    backend: "alpha",
    shots: 100,
    jobId: "oj_job_2",
    counts: { "00": 40, "11": 60 },
  });

  const cmp = compareExperiments(expA, expB);
  assert.equal(cmp.compatible, true);
  assert.ok((cmp.metrics?.totalVariationDistance ?? 1) < 1e-9);
});
