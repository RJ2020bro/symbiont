// The 3D view's frame-time governor (GOV in js/gfx.js), fed synthetic frame times in Node: a screen held at
// a steady cap (30 fps Low Power Mode, 90/120/144 Hz) keeps every effect, a real overload sheds one step at
// a time in order, steady frames bring steps back, and a step that keeps failing stays off (no endless
// shed-and-restore loop).
const test = require("node:test");
const assert = require("node:assert");
const { GOV } = require("../js/gfx.js");

const STEPS = ["refl", "wide", "bloom", "lite", "post", "res1", "res2"];
let seed = 1;
const jitter = (ms, j = 0.06) => { seed = (seed * 16807) % 2147483647; return ms * (1 + (seed / 2147483647 - 0.5) * 2 * j); };

// Feed `ms` of frames; frame(gov) returns the next frame time. Returns the actions taken.
function run(gov, ms, frame) {
  const acts = [];
  for (let t = 0; t < ms;) { const dt = frame(gov); t += dt; const a = gov.feed(dt); if (a) acts.push(a); }
  return acts;
}
const steady = (hz, j) => () => jitter(1000 / hz, j);

test("a 30 fps cap (iPhone Low Power Mode) keeps every effect", () => {
  const g = GOV(STEPS);
  const acts = run(g, 120000, steady(30, 0.1));
  assert.deepStrictEqual(acts, []);
  assert.ok(Math.abs(g.base - 1000 / 30) < 0.01, "baseline " + g.base);
});

test("90, 120 and 144 Hz screens keep every effect", () => {
  for (const hz of [60, 90, 120, 144]) {
    const g = GOV(STEPS);
    assert.deepStrictEqual(run(g, 60000, steady(hz)), [], hz + " Hz");
    assert.ok(Math.abs(g.base - 1000 / hz) < 0.01, hz + " Hz baseline " + g.base);
  }
});

test("a 60 Hz screen alternating 16.7/33.3 ms around a 30 fps median is not stripped", () => {
  let k = 0; const g = GOV(STEPS);
  assert.deepStrictEqual(run(g, 60000, () => (k++ % 3 ? 33.3 : 16.7)), []);
});

test("single long frames (shader compiles, tab switches) shed nothing", () => {
  let k = 0; const g = GOV(STEPS);
  const acts = run(g, 60000, () => { k++; return k % 300 === 0 ? 220 : k % 777 === 0 ? 4000 : jitter(16.7); });
  assert.deepStrictEqual(acts, []);
});

test("long frames during the start-up grace do not count", () => {
  let t = 0; const g = GOV(STEPS, { grace: 2500 });
  const acts = run(g, 30000, () => { const dt = t < 2400 ? 120 : jitter(16.7); t += dt; return dt; });
  assert.deepStrictEqual(acts, []);
  assert.ok(Math.abs(g.base - 1000 / 60) < 0.01);
});

test("a real GPU overload sheds one step at a time, in order", () => {
  const g = GOV(STEPS);
  run(g, 3000, steady(60));
  const acts = run(g, 30000, () => jitter(30));
  const drops = acts.map((a) => a.drop);
  assert.ok(drops.length >= 5, JSON.stringify(acts));
  assert.deepStrictEqual(drops, STEPS.slice(0, drops.length));
  assert.ok(acts.every((a) => a.drop), "no step comes back while frames stay slow");
});

test("an overload from the very first frame still sheds (baseline snaps to the screen's rate)", () => {
  const g = GOV(STEPS);
  const acts = run(g, 10000, () => jitter(24));
  assert.ok(Math.abs(g.base - 1000 / 60) < 0.01, "baseline " + g.base);
  assert.strictEqual(acts[0] && acts[0].drop, "refl");
});

test("the same overload on a 30 fps-capped screen sheds too, once frames fall well under 30 fps", () => {
  const g = GOV(STEPS);
  run(g, 3000, steady(30));
  const acts = run(g, 10000, () => jitter(55));
  assert.strictEqual(acts[0] && acts[0].drop, "refl");
});

test("the caller's own frame cap counts as normal", () => {
  const g = GOV(STEPS, { cap: 1000 / 30 });
  run(g, 3000, steady(60));
  assert.deepStrictEqual(run(g, 60000, steady(30)), []);
});

test("steady frames bring steps back, newest first", () => {
  const g = GOV(STEPS);
  run(g, 3000, steady(60));
  run(g, 9000, () => jitter(30));
  const dropped = g.dropped.slice();
  assert.ok(dropped.length >= 2);
  const acts = run(g, 600000, steady(60));
  assert.deepStrictEqual(acts.map((a) => a.raise), dropped.slice().reverse());
  assert.deepStrictEqual(g.dropped, []);
});

test("no endless shed-and-restore: a step that fails twice stays off", () => {
  // frames are slow while 2 or fewer steps are shed and smooth once 3 are
  const g = GOV(STEPS);
  run(g, 3000, steady(60));
  const acts = run(g, 30 * 60000, (gv) => jitter(gv.dropped.length >= 3 ? 16.7 : 26));
  assert.ok(acts.length <= 12, "actions in 30 minutes: " + acts.length + " " + JSON.stringify(acts));
  const last = run(g, 10 * 60000, (gv) => jitter(gv.dropped.length >= 3 ? 16.7 : 26));
  assert.deepStrictEqual(last, [], "settled");
  assert.strictEqual(g.dropped.length, 3);
  assert.ok(g.locked.length >= 1);
});

test("never raises above the starting set", () => {
  const g = GOV(STEPS);
  const acts = run(g, 600000, steady(60));
  assert.deepStrictEqual(acts, []);
  assert.deepStrictEqual(g.dropped, []);
});

test("grace() after a scene change ignores the hitch", () => {
  const g = GOV(STEPS);
  run(g, 3000, steady(60));
  g.grace(2500);
  let t = 0;
  const acts = run(g, 20000, () => { const dt = t < 2400 ? 60 : jitter(16.7); t += dt; return dt; });
  assert.deepStrictEqual(acts, []);
});
