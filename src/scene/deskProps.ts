// The things on the opening desk come alive under the pointer: each one is
// pushed gently away as the pointer passes, turns a little with its motion,
// and springs back to where it lay. When the page opens they drop onto the
// desk one after another. Positions are in the desk's own coordinates (cm).
import type * as THREE from "three";

/** How far beyond its own size the pointer reaches a thing (cm), and how far it can push it. */
const REACH = 9;
const MAX_PUSH = 3.5;
/** Spring for the push (stiffness, damping), a little under-damped so it settles with a small wobble. */
const STIFF = 110;
const DAMP = 13;
/** Spring for the turn, and how strongly the pointer's sideways motion spins a thing. */
const TURN_STIFF = 70;
const TURN_DAMP = 9;
const SPIN = 0.00035;
const MAX_TURN = 0.3;
/** The drop at the start: from this height (cm), this long (s), one after another this far apart (s). */
const DROP_HEIGHT = 22;
const DROP_TIME = 0.42;
const DROP_STAGGER = 0.055;
/** The little bounce once it lands. */
const BOUNCE_HEIGHT = 0.9;
const BOUNCE_TIME = 0.2;

interface Prop {
  object: THREE.Object3D;
  radius: number;
  /** The offset this module added to the object last frame, taken off again before the next. */
  applied: { x: number; y: number; z: number; turn: number };
  push: { x: number; z: number; vx: number; vz: number };
  turn: number;
  turnSpeed: number;
  /** When its drop starts, in seconds after the entrance begins. */
  dropAt: number;
}

export interface DeskProps {
  /** A thing on the desk; `radius` is about half its length (cm). */
  add(object: THREE.Object3D, radius: number): void;
  /** Where the pointer is on the desk (its own coordinates), or null when it is away; `time` in ms. */
  setPointer(point: { x: number; z: number } | null, time: number): void;
  /** The things start lifted and hidden, and drop in one by one after `delay` seconds (Infinity: hidden until started again). */
  startEntrance(delay: number): void;
  /** The thing being dragged is left alone; it lies where it is put. */
  hold(object: THREE.Object3D | null): void;
  /** Its position was just set from outside (dragged): forget the offset. */
  placed(object: THREE.Object3D): void;
  /** Takes last frame's offsets off, so the caller can set positions of its own. */
  begin(): void;
  /** Works out and adds this frame's offsets; returns true while anything still moves. */
  end(dt: number): boolean;
}

/** A fixed, scattered order for the drop, the same on every visit. */
function scatter(i: number) {
  const x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  return x - Math.floor(x);
}

export function createDeskProps(): DeskProps {
  const props: Prop[] = [];
  let pointer: { x: number; z: number } | null = null;
  const pointerSpeed = { x: 0, z: 0 };
  let pointerTime = 0;
  let held: THREE.Object3D | null = null;
  // Seconds since the entrance began (negative while it waits); null once nothing is dropping.
  let entrance: number | null = null;

  const find = (object: THREE.Object3D) => props.find((p) => p.object === object);

  return {
    add(object, radius) {
      props.push({
        object,
        radius,
        applied: { x: 0, y: 0, z: 0, turn: 0 },
        push: { x: 0, z: 0, vx: 0, vz: 0 },
        turn: 0,
        turnSpeed: 0,
        dropAt: 0,
      });
      // Things that arrive while the others are dropping join in at a random moment.
      const order = [...props].sort((a, b) => scatter(props.indexOf(a)) - scatter(props.indexOf(b)));
      order.forEach((p, i) => (p.dropAt = i * DROP_STAGGER));
    },
    setPointer(point, time) {
      if (point && pointer && time > pointerTime) {
        const dt = Math.min((time - pointerTime) / 1000, 0.1);
        // Smoothed, so one jumpy event does not fling things.
        pointerSpeed.x += ((point.x - pointer.x) / dt - pointerSpeed.x) * 0.5;
        pointerSpeed.z += ((point.z - pointer.z) / dt - pointerSpeed.z) * 0.5;
      } else {
        pointerSpeed.x = pointerSpeed.z = 0;
      }
      pointer = point ? { x: point.x, z: point.z } : null;
      pointerTime = time;
    },
    startEntrance(delay) {
      entrance = -delay;
    },
    hold(object) {
      held = object;
    },
    placed(object) {
      const p = find(object);
      if (!p) return;
      p.applied.x = p.applied.z = 0;
      p.push.x = p.push.z = p.push.vx = p.push.vz = 0;
    },
    begin() {
      for (const p of props) {
        p.object.position.x -= p.applied.x;
        p.object.position.y -= p.applied.y;
        p.object.position.z -= p.applied.z;
        p.object.rotation.y -= p.applied.turn;
      }
    },
    end(frameTime) {
      // A first or frozen frame may have no real time step.
      const dt = Number.isFinite(frameTime) && frameTime > 0 ? frameTime : 0;
      // Big steps (a slow frame, a tab in the background) would make the springs explode.
      const step = Math.min(dt, 1 / 30);
      let moving = false;
      if (entrance !== null) entrance += dt;
      let dropping = false;
      for (const p of props) {
        const o = p.object;
        let lift = 0;
        let spin = 0;
        if (entrance !== null) {
          const t = entrance - p.dropAt;
          if (t < 0) {
            o.visible = false;
            p.applied.x = p.applied.y = p.applied.z = p.applied.turn = 0;
            dropping = true;
            continue;
          }
          o.visible = true;
          if (t < DROP_TIME) {
            // Falling: slowly at first, faster as it nears the desk, turning a little as it comes.
            const left = 1 - t / DROP_TIME;
            lift = DROP_HEIGHT * left * left;
            spin = 0.35 * left * left * (scatter(props.indexOf(p) + 7) - 0.5);
            dropping = true;
          } else if (t < DROP_TIME + BOUNCE_TIME) {
            lift = BOUNCE_HEIGHT * Math.sin((Math.PI * (t - DROP_TIME)) / BOUNCE_TIME);
            dropping = true;
          }
        }
        // The push away from the pointer, and the turn its motion gives.
        let toX = 0;
        let toZ = 0;
        if (pointer && o !== held) {
          const dx = o.position.x - pointer.x;
          const dz = o.position.z - pointer.z;
          const distance = Math.hypot(dx, dz);
          const reach = p.radius + REACH;
          if (distance < reach && distance > 1e-3) {
            const strength = Math.min((reach - distance) * 0.45, MAX_PUSH);
            toX = (dx / distance) * strength;
            toZ = (dz / distance) * strength;
            p.turnSpeed += (dx * pointerSpeed.z - dz * pointerSpeed.x) * SPIN * (1 - distance / reach);
          }
        }
        const s = p.push;
        s.vx += ((toX - s.x) * STIFF - s.vx * DAMP) * step;
        s.vz += ((toZ - s.z) * STIFF - s.vz * DAMP) * step;
        s.x += s.vx * step;
        s.z += s.vz * step;
        p.turnSpeed += (-p.turn * TURN_STIFF - p.turnSpeed * TURN_DAMP) * step;
        p.turn = Math.max(-MAX_TURN, Math.min(MAX_TURN, p.turn + p.turnSpeed * step));
        // At rest: snap to exactly nothing, so a still desk asks for no frames.
        const still = Math.abs(s.x - toX) + Math.abs(s.z - toZ) < 0.005 && Math.abs(s.vx) + Math.abs(s.vz) < 0.01;
        if (still) {
          s.x = toX;
          s.z = toZ;
          s.vx = s.vz = 0;
        }
        const turnStill = Math.abs(p.turn) < 0.0005 && Math.abs(p.turnSpeed) < 0.002;
        if (turnStill) p.turn = p.turnSpeed = 0;
        moving ||= !still || !turnStill;
        p.applied.x = s.x;
        p.applied.y = lift;
        p.applied.z = s.z;
        p.applied.turn = p.turn + spin;
        o.position.x += p.applied.x;
        o.position.y += p.applied.y;
        o.position.z += p.applied.z;
        o.rotation.y += p.applied.turn;
      }
      if (entrance !== null && !dropping) entrance = null;
      // While the entrance waits to be started, nothing moves.
      return moving || (entrance !== null && Number.isFinite(entrance));
    },
  };
}
