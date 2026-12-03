// Types for the parts of the hand kit (hand.js, built from el-paketi) that the scene uses.
import * as THREE from "three";

export type HandPose = { curl: number[]; spread: number };
export type HandFinger = "index" | "middle" | "ring" | "pinky" | 0 | 1 | 2 | 3;

export class HandMaterial extends THREE.ShaderMaterial {}

export class Hand extends THREE.Group {
  static load(options?: { material?: string; pose?: string | HandPose; size?: number; mirror?: boolean; progress?: number; textureUrl?: string | null }): Promise<Hand>;
  material: HandMaterial;
  mesh: THREE.Mesh;
  /** 0..1 through the built-in clip; 1 is its last frame. */
  progress: number;
  /** How much the fingers and the hand sway on their own. */
  idle: number;
  setPose(pose: string | HandPose, instant?: boolean): this;
  setCurl(finger: HandFinger, curl: number): this;
  setSpread(spread: number): this;
  /** 0..1: the finger curls in a little and glows. */
  setPress(finger: HandFinger, amount: number): this;
  getFingertip(finger: HandFinger, target?: THREE.Vector3): THREE.Vector3;
  /** Places the camera where the model was made to be seen from (scale: how much further away); returns the fov it was made for. */
  getDesignedView(camera: THREE.Camera, scale?: number): number;
  /** dt in seconds. */
  update(dt: number): void;
  dispose(): void;
}
