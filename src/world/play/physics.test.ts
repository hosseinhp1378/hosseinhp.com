// Unit tests for the gym's ball (CONSTRAINTS.md, Physics). Run: npm run test:unit
import { test } from "node:test";
import assert from "node:assert/strict";
import { COURT, LIBERO, R, STEP, firstBounce, playServe, previewToNet, servePlan } from "./physics.ts";

test("the same gesture gives the same flight", () => {
  for (const [p, yaw, side] of [
    [0.3, 0.1, 0],
    [0.62, -0.22, 0],
    [0.8, 0.05, 14],
  ]) {
    const a = playServe(servePlan(p, yaw, side));
    const b = playServe(servePlan(p, yaw, side));
    assert.deepEqual(a.frames, b.frames);
    assert.equal(a.outcome, b.outcome);
    assert.deepEqual(a.at, b.at);
  }
});

test("the solver lands a shot where the gesture aimed", () => {
  // Without a float's wobble (power 0.45 and up) the first bounce lands within
  // 30 cm of the aim, across the court and at every depth the power can ask for.
  for (let p = 0.45; p <= 0.9; p += 0.05) {
    for (const yaw of [-0.3, -0.15, 0, 0.15, 0.3]) {
      const plan = servePlan(p, yaw);
      const bounce = firstBounce(plan);
      const miss = Math.hypot(bounce.x - plan.aim.x, bounce.z - plan.aim.z);
      assert.ok(miss < 0.3, `p ${p.toFixed(2)} yaw ${yaw}: landed ${miss.toFixed(2)} m from the aim`);
    }
  }
});

test("a serve with the power to reach the net clears it", () => {
  // MIN_DEPTH is 10.1 m: power 0.15 and up.
  for (let p = 0.15; p <= 1; p += 0.05) {
    const plan = servePlan(p, 0);
    const pts = previewToNet(plan);
    const last = pts[pts.length - 1];
    assert.ok(last.y > COURT.netTop + R, `p ${p.toFixed(1)}: ${last.y.toFixed(2)} m at z ${last.z.toFixed(2)}`);
  }
});

test("too much power goes out long, by the right distance", () => {
  const rally = playServe(servePlan(1, 0));
  assert.equal(rally.outcome, "outLong");
  assert.ok(Math.abs(rally.by - (rally.at.z - COURT.far)) < 0.11);
});

test("too little power doesn't get over", () => {
  const rally = playServe(servePlan(0.02, 0));
  assert.ok(rally.outcome === "net" || rally.outcome === "short", rally.outcome);
});

test("a serve straight at him is dug, and one far from him is an ace", () => {
  // Aimed at his spot: depth 15.7 m is power (15.7 - 8.4) / 11.6.
  const at = playServe(servePlan((LIBERO.home.z - 8.4) / 11.6, 0));
  assert.equal(at.outcome, "dig");
  // Hard and deep into the corner, away from him (yaw 0.2 lands 4.1 m across).
  const corner = playServe(servePlan(0.82, 0.2));
  assert.equal(corner.outcome, "ace");
  // He arrives late for the ace, after his reaction time.
  assert.ok(corner.run.start === LIBERO.reaction && corner.run.end > corner.decidedAt);
});

test("frames are one fixed step apart", () => {
  const rally = playServe(servePlan(0.6, 0.1));
  // The first frames before the bounce move by speed x STEP, never more.
  for (let i = 1; i < 40; i++) {
    const a = rally.frames[i - 1];
    const b = rally.frames[i];
    const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    assert.ok(d < 40 * STEP, `step ${i}: ${d}`);
  }
});
