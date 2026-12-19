import assert from "node:assert/strict";
import test from "node:test";
import { extractCounts, jobError, jobIdOf } from "./ojanvu-api.ts";
import { QUANTUM_PROVIDERS, getProvider } from "./quantum-providers.ts";

test("All 5 quantum providers are registered", () => {
  assert.equal(QUANTUM_PROVIDERS.length, 5);
  assert.equal(getProvider("ojanvu").name, "Ojanvu Planck 2");
  assert.equal(getProvider("ibm").name, "IBM Quantum");
  assert.equal(getProvider("ionq").name, "IonQ");
  assert.equal(getProvider("rigetti").name, "Rigetti QCS");
  assert.equal(getProvider("custom").name, "Custom QASM Endpoint");
});

test("Synthetic fixture: extractCounts normalizes provider responses", () => {
  const direct = extractCounts({ counts: { "00": 512, "11": 488 } });
  assert.deepEqual(direct, { "00": 512, "11": 488 });

  const nested = extractCounts({ result_data: { counts: { "0": 1000 } } });
  assert.deepEqual(nested, { "0": 1000 });

  assert.equal(extractCounts({}), null);
});

test("Synthetic fixture: jobIdOf and jobError handle job payloads", () => {
  assert.equal(jobIdOf({ job_id: "job-123" }), "job-123");
  assert.equal(jobIdOf({ id: "job-456" }), "job-456");
  assert.equal(jobError({ error: "Invalid QASM" }), "Invalid QASM");
});
