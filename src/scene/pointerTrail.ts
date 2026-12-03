// A faint smudge that follows the mouse: as the pointer moves it leaves a
// trail in a small, low-resolution buffer of motion, which fades over about
// a second; the final picture is pushed a little along that motion, with a
// touch of colour fringing, like a finger dragged across wet paint.
import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

/** The trail buffer's size against the screen's. */
const SCALE = 0.25;
/** How much of the trail is left after a sixtieth of a second. */
const FADE = 0.93;
/** The brush's radius, as a share of the screen's height. */
const BRUSH = 0.06;
/** The trail is drawn until it has faded below this. */
const QUIET_AFTER_MS = 1400;

const trailMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {
      previous: { value: null },
      from: { value: new THREE.Vector2() },
      to: { value: new THREE.Vector2() },
      motion: { value: new THREE.Vector2() },
      aspect: { value: 1 },
      fade: { value: FADE },
      brush: { value: BRUSH },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D previous;
      uniform vec2 from;
      uniform vec2 to;
      uniform vec2 motion;
      uniform float aspect;
      uniform float fade;
      uniform float brush;
      varying vec2 vUv;
      void main() {
        vec2 last = texture2D(previous, vUv).rg * fade;
        // Distance to the pointer's path this frame, with the screen's proportions.
        vec2 p = vec2(vUv.x * aspect, vUv.y);
        vec2 a = vec2(from.x * aspect, from.y);
        vec2 b = vec2(to.x * aspect, to.y);
        vec2 ab = b - a;
        float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
        float d = length(p - a - ab * t);
        float weight = 1.0 - smoothstep(0.0, brush, d);
        vec2 next = last + motion * weight * weight;
        // It never runs away: a fast flick is capped.
        float size = length(next);
        if (size > 0.06) next *= 0.06 / size;
        gl_FragColor = vec4(next, 0.0, 1.0);
      }`,
    depthTest: false,
    depthWrite: false,
  });

/** The pass that pushes the picture along the trail, for the effect composer. */
export const TrailShader = {
  name: "TrailShader",
  uniforms: { tDiffuse: { value: null }, trail: { value: null }, amount: { value: 1 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D trail;
    uniform float amount;
    varying vec2 vUv;
    void main() {
      vec2 push = texture2D(trail, vUv).rg * amount;
      vec2 uv = vUv - push;
      // Colour fringing along the push: red trails a little behind, blue a little ahead.
      vec4 color = texture2D(tDiffuse, uv);
      color.r = texture2D(tDiffuse, uv - push * 0.35).r;
      color.b = texture2D(tDiffuse, uv + push * 0.35).b;
      gl_FragColor = color;
    }`,
};

export interface PointerTrail {
  /** The trail as it is now, for the composer's pass. */
  texture(): THREE.Texture;
  /** A mouse position in the window (CSS pixels). */
  move(x: number, y: number, time: number): void;
  setSize(width: number, height: number): void;
  /** Draws this frame's trail; returns false once there is nothing left to show. */
  update(renderer: THREE.WebGLRenderer, dt: number, now: number): boolean;
  dispose(): void;
}

export function createPointerTrail(canvas: HTMLCanvasElement): PointerTrail {
  const options = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  let read = new THREE.WebGLRenderTarget(1, 1, options);
  let write = new THREE.WebGLRenderTarget(1, 1, options);
  const material = trailMaterial();
  const quad = new FullScreenQuad(material);
  const last = new THREE.Vector2(-1, -1);
  const now = new THREE.Vector2(-1, -1);
  let lastMove = -Infinity;
  let started = false;
  let cleared = false;

  return {
    texture: () => read.texture,
    move(x, y, time) {
      const rect = canvas.getBoundingClientRect();
      now.set((x - rect.left) / rect.width, 1 - (y - rect.top) / rect.height);
      if (!started) {
        last.copy(now);
        started = true;
      }
      lastMove = time;
    },
    setSize(width, height) {
      const w = Math.max(1, Math.round(width * SCALE));
      const h = Math.max(1, Math.round(height * SCALE));
      read.setSize(w, h);
      write.setSize(w, h);
      material.uniforms.aspect.value = width / Math.max(height, 1);
      cleared = false;
    },
    update(renderer, dt, time) {
      const quiet = time - lastMove > QUIET_AFTER_MS;
      if (quiet && cleared) return false;
      const target = renderer.getRenderTarget();
      const u = material.uniforms;
      u.previous.value = read.texture;
      u.from.value.copy(last);
      u.to.value.copy(now);
      // The push follows the pointer's motion this frame, scaled to the screen.
      u.motion.value.copy(now).sub(last).multiplyScalar(0.55);
      u.fade.value = quiet ? 0 : Math.pow(FADE, dt * 60);
      renderer.setRenderTarget(write);
      quad.render(renderer);
      renderer.setRenderTarget(target);
      [read, write] = [write, read];
      last.copy(now);
      cleared = quiet;
      return true;
    },
    dispose() {
      read.dispose();
      write.dispose();
      material.dispose();
      quad.dispose();
    },
  };
}
