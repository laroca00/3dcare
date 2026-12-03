// While the hand holds the freshly printed mug (or the visitor touches it),
// the edges of the screen light up: a soft frame of colour that turns slowly
// round the picture, pink, orange, yellow and cyan, brightest at the very
// edge. As it comes on, a ring of light runs out across the screen from the
// scroll bar and gives the frame a push as it passes. Drawn on the finished
// picture, last of all.
import * as THREE from "three";

/** The four colours, from the top left corner clockwise. */
export const EDGE_COLORS = ["#ff9cff", "#ff9638", "#ffff22", "#54ffff"] as const;
/** How fast the colours turn round the frame (radians a second). */
const TURN = 5;
/** How long the ring takes to cross the screen (s). */
const PULSE_TIME = 2;

export const EdgeGlowShader = {
  name: "EdgeGlowShader",
  uniforms: {
    tDiffuse: { value: null },
    resolution: { value: new THREE.Vector2(1, 1) },
    cover: { value: new THREE.Vector2(1, 1) },
    padding: { value: 50 },
    amount: { value: 0 },
    pulse: { value: 1 },
    pulseFrom: { value: new THREE.Vector2(1, 0.5) },
    turn: { value: 0 },
    colors: { value: EDGE_COLORS.map((c) => new THREE.Color(c).convertSRGBToLinear()) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 resolution;
    uniform vec2 cover;
    uniform float padding;
    uniform float amount;
    uniform float pulse;
    uniform vec2 pulseFrom;
    uniform float turn;
    uniform vec3 colors[4];
    varying vec2 vUv;

    // Signed distance to a box of half size b (negative inside).
    float boxDistance(vec2 p, vec2 b) {
      vec2 d = abs(p) - b;
      return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
    }
    float rampUp(float from, float to, float x) { return clamp((x - from) / (to - from), 0.0, 1.0); }
    float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

    void main() {
      // The colours: one in each corner of a square that spins round the
      // middle of the screen, blended between them.
      vec2 g = (vUv - 0.5) * cover * 2.0;
      float c = cos(turn), s = sin(turn);
      g = clamp(mat2(c, -s, s, c) * g * 0.5 + 0.5, 0.0, 1.0);
      vec3 top = mix(colors[0], colors[1], g.x);
      vec3 bottom = mix(colors[3], colors[2], g.x);
      vec3 tint = mix(bottom, top, g.y);
      // Richer, and brighter than white at full strength.
      tint = tint * tint * tint * 2.0;

      // The ring: it starts at the scroll bar and grows until it has left the
      // screen, a band half the screen's diagonal wide.
      vec2 aspect = vec2(resolution.x / resolution.y, 1.0);
      vec2 fromBar = (vUv - pulseFrom) * aspect;
      float diagonal = length(aspect);
      float front = pulse * 2.0 * diagonal - length(fromBar);
      float wave = smoothstep(0.0, 0.5 * diagonal, front) * smoothstep(diagonal, 0.5 * diagonal, front) * amount;
      vec2 outward = normalize(fromBar);

      // The frame: a thin bright edge and a wider soft one, both pushed out a little by the ring.
      vec2 p = (vUv - 0.5) * resolution + outward * wave * 0.01 * resolution.x;
      float edge = rampUp(0.0, padding * 2.5, boxDistance(p, resolution * 0.5 - padding * 2.0) - padding);
      float halo = rampUp(0.0, padding * 5.5, boxDistance(p, resolution * 0.5 - padding * 3.0) - padding * 1.5);
      edge = edge * edge * edge;
      halo = pow(halo, 5.0);

      // The picture itself ripples as the ring's middle passes.
      float ripple = smoothstep(0.0, 0.4, abs(front - 0.5 * diagonal)) * wave;
      // (The grain before it can leave a pixel just below zero, which the power would turn into nothing at all.)
      vec3 color = pow(max(texture2D(tDiffuse, vUv - outward * ripple * 0.005).rgb, 0.0), vec3(2.2));
      float light = (0.001 + edge + halo * 0.5) * 5.0;
      color += amount * tint * light;
      color += wave * (edge * 0.25 + halo * 0.25 + tint * 0.05);
      color = min(color, 1.0);
      // A touch of noise, so the soft colour does not band on the dark room.
      gl_FragColor = vec4(pow(color, vec3(1.0 / 2.2)) + (noise(gl_FragCoord.xy) - 0.5) * 0.008, 1.0);
    }`,
};

export interface EdgeGlow {
  /** amount 0..1; dt in seconds; `scrollMiddle` 0..1 is where the scroll bar's thumb is, top to bottom. Returns whether it needs drawing. */
  update(amount: number, dt: number, scrollMiddle: number): boolean;
  /** The drawing buffer's size in pixels, and its pixel ratio. */
  setSize(width: number, height: number, pixelRatio: number): void;
}

export function createEdgeGlow(uniforms: (typeof EdgeGlowShader)["uniforms"]): EdgeGlow {
  let turn = 0;
  let pulse = 1;
  let wasOn = false;
  return {
    update(amount, dt, scrollMiddle) {
      const on = amount > 0;
      // Each time it comes on, the ring runs again.
      if (on && !wasOn) pulse = 0;
      wasOn = on;
      if (!on && pulse >= 1) return false;
      pulse = Math.min(1, pulse + dt / PULSE_TIME);
      turn -= TURN * dt;
      uniforms.amount.value = 1 - Math.cos((Math.min(amount, 1) * Math.PI) / 2);
      uniforms.pulse.value = pulse;
      uniforms.turn.value = turn;
      // Just beyond the right edge, level with the scroll bar's thumb.
      uniforms.pulseFrom.value.set(1.001, 1 - scrollMiddle);
      return true;
    },
    setSize(width, height, pixelRatio) {
      uniforms.resolution.value.set(width, height);
      const diagonal = Math.hypot(width, height);
      uniforms.cover.value.set(width / diagonal, height / diagonal);
      uniforms.padding.value = Math.min(50 * pixelRatio, Math.min(width, height) * 0.1);
    },
  };
}
