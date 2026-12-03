// A hand that rises behind the freshly printed mug and holds it up to the
// camera. The hand is the hand kit's (src/scene/handKit, built from
// el-paketi), drawn with its original baked texture. Its model is only whole from
// the view it was made for, its palm towards the camera, so it is turned to be
// seen from just that view: it stands behind the mug, palm forward, and its
// fingers curl in round the mug as it takes hold.
import * as THREE from "three";
import type { Hand as KitHand } from "./handKit/hand";
import { smoothstep } from "./timeline";

export interface Hand {
  /** Add to the mug, so the hand moves with it. */
  object: THREE.Group;
  /**
   * reach 0..1: from below the picture to behind the mug; grip 0..1: fingers
   * loosely open to curled round its side; dt: seconds since the last frame, 0 for a
   * frozen frame (the fingers then take their pose at once, without sway).
   */
  update(reach: number, grip: number, dt: number): void;
  /** Where the four fingertips are (index to little finger), in the world, as last drawn. */
  fingerTips(): readonly THREE.Vector3[];
  /** How far each finger (index to little finger) opens off the mug on its own, 0..1. */
  setFingers(lift: readonly number[]): void;
  dispose(): void;
}

const FINGERS = ["index", "middle", "ring", "pinky"] as const;
/**
 * How large the hand is drawn: its longest side, in cm like the mug. The model is
 * made at life size (in metres) and 19 cm keeps it there, so it stands to the mug
 * (9 cm tall, 8 cm across) as a real hand does.
 */
const SIZE = 19;
/** Where in the kit's built-in clip the hand is posed (0..1): early on, open, and before then the model has holes between the fingers. */
const CLIP = 0.25;
/** The kit's curl (0 open .. 1 fist) at which the fingers bend no further than the clip has them. */
const FLAT = 0.36;
/** How far each finger curls when the hand holds the mug, index to little finger: the index stands up beside the mug, the others lie under its base. */
const CUPPED = [0.32, 0.55, 0.56, 0.58];
/** While it rises, the hand is held open this much of the way to holding: all the way, so it keeps the one pose. */
const OPEN = 1;
/** Where the hand faces from, in the mug's frame: towards the camera, which is at +z and a little above. */
const FACING = new THREE.Vector3(0, 0.2, 1).normalize();
/** Where the middle of the hand stands, in the mug's frame (cm, the base's centre at 0): below the mug, a little behind and to its left, so the mug sits on the fingers. */
const PLACE = new THREE.Vector3(-2, -4.2, -4);
/** The wrist, cut off square in the model, fades out from this far below the hand's middle to this far (cm). */
const FADE = [5, 8.5];
/** How far a finger opens (in its share of being cupped) when the pointer comes near it. */
const LIFT = 0.8;
/** How far below the hand starts (cm). */
const AWAY = 46;

export async function loadHand(): Promise<Hand> {
  // The kit (model and texture inside) comes in its own file, only when the hand is needed.
  const { Hand: Kit } = await import("./handKit/hand");
  // The original look: the full 2048px baked texture, drawn as sharp as the GPU allows.
  const kit: KitHand = await Kit.load({ material: "original", progress: CLIP, size: SIZE });
  const texture = kit.material.uniforms.u_handTexture.value as THREE.Texture | null;
  if (texture) {
    texture.anisotropy = 16;
    texture.needsUpdate = true;
  }

  // The view the hand was made for, in its own frame (it sits centred on its origin):
  // where it is seen from, and which way is up in that picture.
  const view = new THREE.PerspectiveCamera();
  kit.getDesignedView(view);
  const from = new THREE.Vector3().copy(view.position).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(view.quaternion);
  // Turn the hand so that the camera sees it from that view, upright.
  const basis = (z: THREE.Vector3, y: THREE.Vector3) => {
    const yy = y.clone().addScaledVector(z, -y.dot(z)).normalize();
    return new THREE.Matrix4().makeBasis(yy.clone().cross(z), yy, z);
  };
  const turn = basis(FACING, new THREE.Vector3(0, 1, 0)).multiply(basis(from, up).invert());
  kit.applyMatrix4(turn.setPosition(PLACE));

  // The skin turns see-through towards the wrist, along the picture's down,
  // so the cut never shows: from fadeFrom, fully gone after 1 / |fadeAlong|.
  const fadeFrom = new THREE.Vector3();
  const fadeAlong = new THREE.Vector3();
  const material = kit.material;
  material.uniforms.u_fadeFrom = { value: fadeFrom };
  material.uniforms.u_fadeAlong = { value: fadeAlong };
  material.fragmentShader = material.fragmentShader
    .replace("void main() {", "uniform vec3 u_fadeFrom;\nuniform vec3 u_fadeAlong;\nvoid main() {")
    .replace(
      "gl_FragColor = vec4(color, alpha);",
      "alpha *= 1.0 - smoothstep(0.0, 1.0, dot(v_worldPosition - u_fadeFrom, u_fadeAlong));\n  gl_FragColor = vec4(color, alpha);",
    );
  const fadeTo = new THREE.Vector3();
  kit.mesh.onBeforeRender = () => {
    kit.localToWorld(fadeFrom.copy(up).multiplyScalar(-FADE[0]));
    kit.localToWorld(fadeTo.copy(up).multiplyScalar(-FADE[1]));
    fadeAlong.subVectors(fadeTo, fadeFrom).divideScalar(fadeTo.distanceToSquared(fadeFrom));
  };

  const object = new THREE.Group();
  object.add(kit);
  object.visible = false;
  /** How far each finger is lifted off the mug by the pointer, 0..1. */
  const lift = [0, 0, 0, 0];
  const pose = { curl: [0, 0, 0, 0], spread: 0 };
  const tips = FINGERS.map(() => new THREE.Vector3());

  return {
    object,
    update(reach, cupped, dt) {
      object.visible = reach > 0.001;
      if (!object.visible) return;
      object.position.y = -(1 - smoothstep(reach)) * AWAY;
      const amount = OPEN + (1 - OPEN) * smoothstep(cupped);
      for (let i = 0; i < 4; i++) pose.curl[i] = FLAT + (CUPPED[i] - FLAT) * (amount - lift[i] * LIFT);
      // A frozen frame takes the pose at once; otherwise the kit's springs follow it, with a little sway.
      kit.setPose(pose, dt <= 0);
      kit.update(dt);
    },
    fingerTips() {
      tips.forEach((t, i) => kit.getFingertip(FINGERS[i], t));
      return tips;
    },
    setFingers(amounts) {
      amounts.forEach((a, i) => (lift[i] = Math.max(0, a)));
    },
    dispose() {
      kit.dispose();
    },
  };
}
