import assert from "node:assert/strict";
import test from "node:test";
import { createExecutionRecord, normalizeProviderStatus } from "./job-manager.ts";

test("normalizeProviderStatus maps provider statuses accurately", () => {
  assert.equal(normalizeProviderStatus("done"), "COMPLETED");
  assert.equal(normalizeProviderStatus("SUCCEEDED"), "COMPLETED");
  assert.equal(normalizeProviderStatus("in_progress"), "RUNNING");
  assert.equal(normalizeProviderStatus("pending"), "QUEUED");
  assert.equal(normalizeProviderStatus("cancelled"), "CANCELLED");
  assert.equal(normalizeProviderStatus("timeout"), "TIMED_OUT");
  assert.equal(normalizeProviderStatus("error"), "FAILED");
});

test("createExecutionRecord initializes CREATED state without credentials", () => {
  const rec = createExecutionRecord({
    providerId: "ojanvu",
    backendId: "auto",
    circuitName: "bell-state",
    qasmSource: "OPENQASM 2.0;",
    shots: 1000,
  });
  assert.equal(rec.status, "CREATED");
  assert.equal(rec.providerJobId, null);
  assert.equal(rec.counts, null);
});
