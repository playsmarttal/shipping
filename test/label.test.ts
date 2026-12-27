import assert from "node:assert/strict";
import { test } from "node:test";
import { issueSimulatedLabel } from "../src/label.ts";

test("a simulated carrier failure creates no label", () => {
  assert.throws(() => issueSimulatedLabel("task-1", { fail: true }), /השליח לא ענה/);
  const label = issueSimulatedLabel("task-1", { fail: false, now: 1_700_000_000_000 });
  assert.match(label.tracking, /^PS-SIM-/);
  assert.match(label.labelUrl, /task-1/);
  assert.equal(label.carrierName, "SimulatedCarrier");
});
