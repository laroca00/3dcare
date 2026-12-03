import assert from "node:assert/strict";
import { test } from "node:test";
import { createSecondOrder } from "./secondOrder.ts";

test("it reaches the target, overshooting a little on the way when lightly damped", () => {
  const s = createSecondOrder(0, 1.5, 0.5, 3);
  let peak = 0;
  for (let i = 0; i < 240; i++) peak = Math.max(peak, s.update(1 / 60, 1));
  assert.ok(peak > 1.05 && peak < 1.8, `peak ${peak}`);
  assert.ok(Math.abs(s.value - 1) < 0.01, `ends at ${s.value}`);
});

test("a long, slow frame does not make it blow up", () => {
  const s = createSecondOrder(0, 1.5, 0.5, 3);
  s.update(0.5, 1);
  s.update(0.5, 0);
  assert.ok(Number.isFinite(s.value) && Math.abs(s.value) < 3, `value ${s.value}`);
});

test("no time step leaves it where it is", () => {
  const s = createSecondOrder(0.3, 1.5, 0.5, 3);
  assert.equal(s.update(0, 1), 0.3);
});
