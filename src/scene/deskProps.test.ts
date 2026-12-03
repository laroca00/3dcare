import assert from "node:assert/strict";
import { test } from "node:test";
import type * as THREE from "three";
import { createDeskProps } from "./deskProps.ts";

/** Just enough of an object for the props: a place, a turn and whether it shows. */
const thing = (x: number, z: number) => ({ position: { x, y: 0, z }, rotation: { y: 0 }, visible: true }) as unknown as THREE.Object3D;

/** Runs the props for `seconds` at 60 frames a second; returns whether they still moved on the last frame. */
function run(props: ReturnType<typeof createDeskProps>, seconds: number) {
  let moving = false;
  for (let i = 0; i < seconds * 60; i++) {
    props.begin();
    moving = props.end(1 / 60);
  }
  return moving;
}

test("a thing is pushed away from the pointer and springs back to where it lay once the pointer goes", () => {
  const props = createDeskProps();
  const pencil = thing(10, 0);
  props.add(pencil, 5);
  props.setPointer({ x: 6, z: 0 }, 0);
  run(props, 1);
  assert.ok(pencil.position.x > 10.5, `pushed to ${pencil.position.x}`);
  assert.ok(pencil.position.x < 10 + 3.6, "never further than the largest push");
  props.setPointer(null, 1000);
  const moving = run(props, 3);
  assert.equal(moving, false);
  assert.equal(pencil.position.x, 10);
  assert.equal(pencil.position.z, 0);
  assert.equal(pencil.rotation.y, 0);
});

test("a thing out of the pointer's reach does not move", () => {
  const props = createDeskProps();
  const cube = thing(100, 100);
  props.add(cube, 2);
  props.setPointer({ x: 0, z: 0 }, 0);
  assert.equal(run(props, 1), false);
  assert.equal(cube.position.x, 100);
});

test("the thing being dragged is left where it is put", () => {
  const props = createDeskProps();
  const ruler = thing(0, 0);
  props.add(ruler, 10);
  props.hold(ruler);
  props.setPointer({ x: 1, z: 0 }, 0);
  run(props, 1);
  assert.equal(ruler.position.x, 0);
});

test("things wait hidden until the entrance starts, then drop in one by one and come to rest in place", () => {
  const props = createDeskProps();
  const a = thing(0, 0);
  const b = thing(30, 0);
  props.add(a, 3);
  props.add(b, 3);
  props.startEntrance(Infinity);
  assert.equal(run(props, 1), false, "a waiting entrance asks for no frames");
  assert.equal(a.visible, false);
  assert.equal(b.visible, false);
  props.startEntrance(0.5);
  run(props, 0.52);
  // One has started to fall, the other waits its turn.
  assert.notEqual(a.visible, b.visible);
  const falling = a.visible ? a : b;
  assert.ok(falling.position.y > 1, "it falls from above");
  assert.equal(run(props, 2), false);
  for (const t of [a, b]) {
    assert.equal(t.visible, true);
    assert.equal(t.position.y, 0);
    assert.equal(t.rotation.y, 0);
  }
});
