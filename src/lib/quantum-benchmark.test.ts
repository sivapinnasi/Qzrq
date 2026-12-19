import assert from "node:assert/strict";
import test from "node:test";
import { BUILTIN_BENCHMARK_WORKLOADS, evaluateBenchmarkRun } from "./quantum-benchmark.ts";

test("Synthetic fixture: evaluateBenchmarkRun computes completion rate, entropy, and TVD", () => {
  const bell = BUILTIN_BENCHMARK_WORKLOADS[0]!;
  const report = evaluateBenchmarkRun(bell, [
    { runId: "r1", provider: "ojanvu", backend: "alpha", jobId: "j1", status: "COMPLETED", shots: 100, counts: { "00": 50, "11": 50 } },
    { runId: "r2", provider: "ojanvu", backend: "alpha", jobId: "j2", status: "COMPLETED", shots: 100, counts: { "00": 50, "11": 50 } },
    { runId: "r3", provider: "ojanvu", backend: "alpha", jobId: "j3", status: "FAILED", shots: 100, counts: null },
  ]);

  assert.equal(report.totalRuns, 3);
  assert.equal(report.completedRuns, 2);
  assert.equal(report.failedRuns, 1);
  assert.ok(Math.abs(report.completionRate - 2 / 3) < 1e-9);
  assert.ok(Math.abs((report.meanEntropy ?? 0) - 1.0) < 1e-9);
  assert.ok((report.crossRunTvd ?? 1) < 1e-9);
});
