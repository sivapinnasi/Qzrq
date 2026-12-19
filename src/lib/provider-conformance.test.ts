import assert from "node:assert/strict";
import test from "node:test";
import { evaluateConformanceProfile } from "./provider-conformance.ts";

test("Conformance profile marks Incomplete Verification when mandatory test is skipped", () => {
  const report = evaluateConformanceProfile("QZRQ-HARDWARE-EXECUTION-1.0", "ojanvu", [
    { testId: "t1", mandatory: true, status: "PASS", message: "Auth ok" },
    { testId: "t2", mandatory: true, status: "SKIPPED", message: "No live key" },
  ]);

  assert.equal(report.passedCount, 1);
  assert.equal(report.skippedCount, 1);
  assert.equal(report.certificationLabel, "Incomplete Verification");
});

test("Conformance profile passes when all mandatory tests pass", () => {
  const report = evaluateConformanceProfile("QZRQ-PROVIDER-API-1.0", "ojanvu", [
    { testId: "t1", mandatory: true, status: "PASS", message: "Contract ok" },
  ]);

  assert.equal(report.certificationLabel, "API Conformant");
});
