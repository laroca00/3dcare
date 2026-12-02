import assert from "node:assert/strict";
import { test } from "node:test";
import { MUG_SHAPES, SHAPES, handleGrip, mugWidth } from "./mugShapes.ts";
import { LAYERS, LAYER_HEIGHT, MUG_RADIUS } from "./storyMotion.ts";

test("the measurements on the plan match each mug", () => {
  assert.equal(mugWidth("double"), 15.6);
  assert.equal(mugWidth("single"), 12);
  assert.equal(mugWidth("tgrip"), 16.8);
});

test("every handle is printed inside the mug's layers, bottom first", () => {
  for (const id of MUG_SHAPES) {
    const { blocks, reach } = SHAPES[id];
    const layers = blocks.map((b) => b.layer);
    assert.deepEqual(layers, [...layers].sort((a, b) => a - b));
    for (const b of blocks) {
      assert.ok(b.layer >= 0 && b.layer < LAYERS);
      assert.ok(b.x + b.width / 2 <= reach + 1e-9, `${id} reaches past its outline`);
    }
  }
});

test("the hand grips each handle on the right, within its reach and the mug's height", () => {
  for (const id of MUG_SHAPES) {
    const { x, y } = handleGrip(id);
    assert.ok(SHAPES[id].sides.includes(1));
    assert.ok(x > MUG_RADIUS + 1 && x <= SHAPES[id].reach, `${id} x`);
    assert.ok(y > 1 && y < LAYERS * LAYER_HEIGHT - 1, `${id} y`);
  }
  assert.deepEqual(handleGrip("double"), handleGrip("single"));
});
