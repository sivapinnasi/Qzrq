import assert from "node:assert/strict";
import test from "node:test";
import {
  exportProjectArchive,
  importProjectArchive,
  previewProjectArchive,
  validateProjectArchive,
} from "./research-archive.ts";
import {
  createCircuitRevision,
  createExperiment,
  createProject,
} from "./research-workspace.ts";

test("Project archive exports and validates cleanly", () => {
  const proj = createProject("Archive Study", "Test portable archive");
  const rev = createCircuitRevision({
    qasmSource: "OPENQASM 2.0;\nqreg q[2];\n",
    circuitHash: "hash-1",
    qubits: 2,
    gateCount: 2,
  });
  const exp = createExperiment({
    projectId: proj.id,
    name: "Exp 1",
    revision: rev,
    provider: "ojanvu",
    backend: "alpha",
    shots: 100,
    jobId: "oj_job_1",
    counts: { "00": 50, "11": 50 },
  });

  const archive = exportProjectArchive(proj, [rev], [exp], [
    { id: "n1", targetId: exp.experimentId, author: "researcher", content: "Note", createdAt: new Date().toISOString() },
  ]);

  assert.equal(validateProjectArchive(archive).valid, true);
  assert.equal(validateProjectArchive({ schemaVersion: "0.0.1" }).valid, false);

  const preview = previewProjectArchive(archive);
  assert.equal(preview.valid, true);
  assert.equal(preview.revisionCount, 1);
  assert.equal(preview.experimentCount, 1);

  const imported = importProjectArchive(archive, new Set());
  assert.equal(imported.success, true);

  const duplicate = importProjectArchive(archive, new Set([proj.id]));
  assert.equal(duplicate.success, false);
});
