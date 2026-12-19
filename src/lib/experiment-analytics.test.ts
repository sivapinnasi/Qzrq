import assert from "node:assert/strict";
import test from "node:test";
import { analyzeMeasurements } from "./experiment-analytics.ts";
import { compareDistributions } from "./experiment-comparison.ts";

test("Synthetic fixture: analyzeMeasurements computes Bell-state entropy", () => {
  const res = analyzeMeasurements({ "00": 500, "11": 500 }, 1000);
  assert.equal(res.totalShots, 1000);
  assert.equal(res.uniqueOutcomes, 2);
  assert.equal(res.shotCountConsistent, true);
  assert.ok(Math.abs(res.shannonEntropy - 1.0) < 1e-9);
});

test("Synthetic fixture: compareDistributions for identical and disjoint distributions", () => {
  const identical = compareDistributions({ "00": 500, "11": 500 }, { "00": 500, "11": 500 });
  assert.ok(identical.totalVariationDistance < 1e-9);
  assert.ok(identical.hellingerDistance < 1e-9);
  assert.ok(identical.jensenShannonDivergence < 1e-9);

  const disjoint = compareDistributions({ "00": 1000 }, { "11": 1000 });
  assert.ok(Math.abs(disjoint.totalVariationDistance - 1.0) < 1e-9);
  assert.ok(Math.abs(disjoint.hellingerDistance - 1.0) < 1e-9);
  assert.ok(Math.abs(disjoint.jensenShannonDivergence - 1.0) < 1e-9);
});
