// The opening desk: a photographed wooden desk and green cutting mat under
// the printer's drawing, with paper clips, a pencil, filament spools, a
// caliper and pliers on the wood, and a pen, an eraser, a ruler, a knife and
// a plant on the mat, seen from above as the story begins. The desk, the mat,
// the pencil, the pen, the eraser, the knife and the clips are photographs
// (public/textures/desk) laid flat; the project's wordmark is printed large
// along the mat's edge, as mats carry their maker's name.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Theme } from "../theme/theme";
import { createDeskProps } from "./deskProps";

/** The desk photograph (px), and where in it the mat's bottom left corner is. */
const BASE_W = 3296;
const BASE_H = 1460;
const BASE_CORNER = { u: 1244, v: 1231 };
/** The mat lies turned in the photograph; this turns it back square to the desk (radians). */
const BASE_TURN = 0.104;
/** cm of desk per pixel of the photograph. */
const BASE_CM = 0.1;
/** Where the mat's bottom left corner is on the desk (cm): the mat lies right of the middle, the wood shows on the left and below it. */
const MAT_CORNER = { x: -19, z: 28 };
const RULER_SCALE = 1.7;
/** Each photographed thing's frame (width / height). Its colour image holds four frames side by side; the second is used. */
const FRAMES = { pencil: 192 / 1980, cutter: 288 / 1536, pen: 204 / 1440, eraser: 270 / 420, paperclip: 150 / 351 };

/** Something on the desk the visitor can pick up and move. */
export interface DeskItem {
  kind: "pencil" | "ruler" | "knife";
  object: THREE.Object3D;
}

export interface Desk {
  object: THREE.Group;
  /** The pencil, the ruler and the knife, for pointing at and dragging. */
  items: DeskItem[];
  /** The item under the pointer (lifts a little) and the one being dragged (lifts more). */
  setHover(item: DeskItem | null): void;
  setHeld(item: DeskItem | null): void;
  /** Moves an item to a point on the desk (world coordinates); a held pencil draws as it goes. */
  moveTo(item: DeskItem, point: THREE.Vector3): void;
  /** Height of the mat's top in world coordinates, for dragging on it. */
  topY(): number;
  /** Where the pointer is on the desk (world coordinates), or null when it is away: things near it lean away. */
  setPointer(point: THREE.Vector3 | null): void;
  /** Things drop onto the desk one by one after `delay` seconds; Infinity keeps them hidden until called again. */
  startEntrance(delay: number): void;
  /** Eases the lifts, the pushes and the drop; returns true while they still need frames. */
  update(dt: number): boolean;
  /** 0..1: the desk fades out as the drawing becomes the printer. The caller keeps it square to the view. */
  setAmount(amount: number): void;
  setTheme(theme: Theme): void;
  dispose(): void;
}

/** Brushed steel: a cool grey with fine streaks running along x. */
function brush(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = "#b9bfc4";
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < h * 3; i++) {
    const y = (i * 7.31) % h;
    const tone = (i * 37) % 9;
    c.fillStyle = tone < 4 ? `rgba(70, 78, 86, ${0.05 + tone * 0.02})` : `rgba(240, 244, 248, ${0.04 + (tone - 4) * 0.025})`;
    const x = ((i * 151) % w) - w * 0.3;
    c.fillRect(x, y, w * (0.3 + ((i * 13) % 7) / 7), 1);
  }
}

/** A brushed steel surface, for the caliper. */
function paintSteel(canvas: HTMLCanvasElement) {
  canvas.width = 512;
  canvas.height = 128;
  brush(canvas.getContext("2d")!, 512, 128);
}

/**
 * Kraft cardboard for a spool's flange, 20 cm across: brown fibres and
 * flecks, and on the top flange the maker's print round the rim.
 */
function paintCard(canvas: HTMLCanvasElement, label: boolean) {
  const S = 512;
  canvas.width = canvas.height = S;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#b08559";
  c.fillRect(0, 0, S, S);
  for (let i = 0; i < 6000; i++) {
    const x = (i * 7919) % S;
    const y = (i * 104729) % S;
    const tone = (i * 37) % 11;
    c.fillStyle = tone < 5 ? `rgba(70, 45, 20, ${0.05 + tone * 0.02})` : `rgba(235, 205, 160, ${0.04 + (tone - 5) * 0.02})`;
    c.save();
    c.translate(x, y);
    c.rotate(((i * 53) % 31) / 10);
    c.fillRect(0, 0, 3 + (i % 9), 1);
    c.restore();
  }
  if (!label) return;
  // One cm is S / 20 px; the shape's centre is the canvas's centre.
  const cm = S / 20;
  c.fillStyle = "rgba(38, 30, 24, 0.82)";
  c.font = `700 ${cm * 0.75}px Inter, system-ui, sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  const text = "PLA · 1.75 mm · 1 kg · 190–220 °C · ";
  const per = (Math.PI * 2) / (text.length * 2);
  for (let i = 0; i < text.length * 2; i++) {
    c.save();
    c.translate(S / 2, S / 2);
    c.rotate(i * per);
    c.translate(0, -8.9 * cm);
    c.fillText(text[i % text.length], 0, 0);
    c.restore();
  }
}

/** Millimetre ticks etched into a brushed steel ruler, 30 cm long. */
function paintRuler(canvas: HTMLCanvasElement) {
  canvas.width = 1200;
  canvas.height = 120;
  const c = canvas.getContext("2d")!;
  brush(c, 1200, 120);
  c.fillStyle = "rgba(34, 38, 42, 0.85)";
  for (let mm = 0; mm <= 300; mm++) {
    const x = 0 + mm * 4;
    const length = mm % 10 === 0 ? 46 : mm % 5 === 0 ? 30 : 18;
    c.fillRect(x, 0, 1.5, length);
  }
  c.font = "600 22px Inter, system-ui, sans-serif";
  c.textAlign = "center";
  for (let cm = 1; cm < 30; cm++) c.fillText(String(cm), cm * 40, 74);
}

/** Where a point of the desk (cm, its own coordinates) is in the desk photograph (px). */
function onPhoto(x: number, z: number) {
  const dx = (x - MAT_CORNER.x) / BASE_CM;
  const dz = (z - MAT_CORNER.z) / BASE_CM;
  const cos = Math.cos(BASE_TURN);
  const sin = Math.sin(BASE_TURN);
  return { u: BASE_CORNER.u + dx * cos + dz * sin, v: BASE_CORNER.v - dx * sin + dz * cos };
}

/**
 * Photo-scanned objects on the desk (CC0, Poly Haven): a pair of pliers
 * for cleaning up prints on the wood under the frosted card, and a small potted
 * succulent in the mat's top right corner. They load after the desk appears;
 * `onLoad` asks for a new frame.
 */
async function loadScans(parent: THREE.Object3D, onLoad: () => void, onPlace: (o: THREE.Object3D) => void) {
  // The loader comes in its own file, only when the desk needs it.
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const base = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/models/`;
  const loader = new GLTFLoader();
  /** Desk objects are drawn a little larger than life, like the rest of the desk. */
  const SCALE = 100 * 1.7;
  const place = (o: THREE.Object3D, x: number, z: number, turn: number, lift = 0, scale = 1) => {
    o.position.set(x, lift, z);
    o.rotation.y = turn;
    o.scale.setScalar(SCALE * scale);
    o.traverse((m) => {
      if ((m as THREE.Mesh).isMesh) m.castShadow = m.receiveShadow = true;
    });
    parent.add(o);
    onPlace(o);
  };
  const layDown = (o: THREE.Object3D) => {
    // Each piece is modelled lying along x; it rests on the desk.
    const box = new THREE.Box3().setFromObject(o);
    o.position.y -= box.min.y;
    return o;
  };
  loader.load(base + "pliers/pliers.gltf", (gltf) => {
    const pliers = new THREE.Group();
    pliers.add(layDown(gltf.scene));
    place(pliers, -62, 31, -0.15);
    onLoad();
  });
  loader.load(base + "potted_plant_04/potted_plant_04.gltf", (gltf) => {
    // Only the pot, the soil and the plant; not the scanned ground under it.
    gltf.scene.getObjectByName("potted_plant_04_ground")?.removeFromParent();
    const plant = new THREE.Group();
    plant.add(layDown(gltf.scene));
    place(plant, 110, -36, 0.6);
    onLoad();
  });
}

export function createDesk(floorY: number, onLoad: () => void = () => {}): Desk {
  const object = new THREE.Group();
  object.position.y = floorY;

  // The wooden desk and the mat: one photograph, painted on a canvas so the
  // pencil can draw on it, laid on a plane reaching past every edge of the
  // screen; past the photograph's edges it is mirrored.
  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = BASE_W;
  baseCanvas.height = BASE_H;
  const baseContext = baseCanvas.getContext("2d")!;
  baseContext.fillStyle = "#c99b6c";
  baseContext.fillRect(0, 0, BASE_W, BASE_H);
  const baseTexture = new THREE.CanvasTexture(baseCanvas);
  baseTexture.colorSpace = THREE.SRGBColorSpace;
  baseTexture.wrapS = baseTexture.wrapT = THREE.MirroredRepeatWrapping;
  baseTexture.anisotropy = 8;
  const assets = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/textures/desk/`;
  new THREE.ImageLoader().load(assets + "BASE.webp", (image) => {
    baseContext.drawImage(image, 0, 0);
    // The project's wordmark, large and faint, along the mat's bottom edge on the right.
    const at = onPhoto(MAT_CORNER.x + 200, MAT_CORNER.z - 4);
    baseContext.save();
    baseContext.translate(at.u, at.v);
    baseContext.rotate(-BASE_TURN);
    baseContext.fillStyle = "rgba(232, 236, 214, 0.08)";
    baseContext.font = `800 ${17.6 / BASE_CM}px "Inter Variable", Inter, system-ui, sans-serif`;
    baseContext.textAlign = "right";
    baseContext.textBaseline = "alphabetic";
    baseContext.fillText("3D CARE", 0, 0);
    baseContext.restore();
    baseTexture.needsUpdate = true;
    onLoad();
  });
  const deskMaterial = new THREE.MeshStandardMaterial({ map: baseTexture, roughness: 0.9, metalness: 0 });
  const deskGeometry = new THREE.PlaneGeometry(900, 600);
  deskGeometry.rotateX(-Math.PI / 2);
  deskGeometry.translate(-14, 0, -62);
  const deskPosition = deskGeometry.getAttribute("position");
  const deskUv = deskGeometry.getAttribute("uv");
  for (let i = 0; i < deskPosition.count; i++) {
    const p = onPhoto(deskPosition.getX(i), deskPosition.getZ(i));
    deskUv.setXY(i, p.u / BASE_W, 1 - p.v / BASE_H);
  }
  const desk = new THREE.Mesh(deskGeometry, deskMaterial);
  desk.position.y = -0.02;
  desk.receiveShadow = true;
  object.add(desk);

  // Soft shadows under the things on the desk, like the photographs' own:
  // each thing's outline, blurred, a little off towards the light's far side.
  // A shadow stays on the desk; as its thing lifts, it moves out and fades.
  /** Pixels per cm in a shadow's canvas. */
  const SHADE_PX = 10;
  /** Which way shadows fall on the desk (its own coordinates). */
  const SHADE_DIR = new THREE.Vector2(1, -0.25).normalize();
  interface Shade {
    thing: THREE.Object3D;
    mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
    rest: number;
    thickness: number;
    strength: number;
  }
  const shades: Shade[] = [];
  let shown = 1;
  /**
   * Gives `thing` a shadow. `bounds` and `draw` are in its own unscaled
   * coordinates (x across, z down the canvas); `draw` fills its outline
   * (the fill style is set). Returns a function that paints the shadow again (for an outline
   * that arrives later).
   */
  function shade(
    thing: THREE.Object3D,
    bounds: { x0: number; x1: number; z0: number; z1: number },
    thickness: number,
    strength: number,
    draw: (c: CanvasRenderingContext2D) => void,
  ) {
    const sx = thing.scale.x;
    const sz = thing.scale.z;
    const blur = 0.35 + thickness * 0.45;
    const pad = blur * 2.5;
    const width = (bounds.x1 - bounds.x0) * sx + pad * 2;
    const depth = (bounds.z1 - bounds.z0) * sz + pad * 2;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width * SHADE_PX);
    canvas.height = Math.ceil(depth * SHADE_PX);
    const texture = new THREE.CanvasTexture(canvas);
    const paint = () => {
      // White where the shadow is, on black: the canvas is the shadow's alpha.
      const c = canvas.getContext("2d")!;
      c.fillStyle = "#000";
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.save();
      // The outline is drawn off the canvas; only its blurred shadow lands on it.
      c.shadowColor = "#fff";
      c.shadowBlur = blur * SHADE_PX;
      c.shadowOffsetX = canvas.width;
      c.translate((pad - bounds.x0 * sx) * SHADE_PX - canvas.width, (pad - bounds.z0 * sz) * SHADE_PX);
      c.scale(sx * SHADE_PX, sz * SHADE_PX);
      c.fillStyle = "#fff";
      draw(c);
      c.restore();
      texture.needsUpdate = true;
    };
    paint();
    const geometry = new THREE.PlaneGeometry(width, depth);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(((bounds.x0 + bounds.x1) / 2) * sx, 0, ((bounds.z0 + bounds.z1) / 2) * sz);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: texture, transparent: true, depthWrite: false, opacity: strength }));
    object.add(mesh);
    // Where it rests is taken once everything is laid out (see below).
    shades.push({ thing, mesh, rest: 0, thickness, strength });
    return paint;
  }
  /** Keeps every shadow under its thing. */
  function placeShades() {
    for (const s of shades) {
      const height = s.thickness + Math.max(0, s.thing.position.y - s.rest);
      const away = 0.2 + height * 1.0;
      s.mesh.visible = s.thing.visible;
      s.mesh.position.set(s.thing.position.x + SHADE_DIR.x * away, 0.01, s.thing.position.z + SHADE_DIR.y * away);
      s.mesh.rotation.y = s.thing.rotation.y;
      s.mesh.material.opacity = s.strength * shown * Math.max(0.25, 1 - (height - s.thickness) / 25);
    }
  }
  /** A rounded rectangle, centred, for outlines. */
  const roundRect = (c: CanvasRenderingContext2D, w: number, d: number, r: number) => {
    c.beginPath();
    c.roundRect(-w / 2, -d / 2, w, d, r);
    c.fill();
  };

  // The photographed things, each laid flat: the picture's top is the thing's
  // front (the pencil's tip, the knife's blade), facing `turn` on the desk.
  const textureLoader = new THREE.TextureLoader();
  const photoTextures: THREE.Texture[] = [];
  const photoMaterials: THREE.Material[] = [];
  /** A photographed thing, `length` cm long; `thickness` (cm) is how high it stands, for its shadow. */
  function photographed(name: string, aspect: number, length: number, thickness: number) {
    const colour = textureLoader.load(assets + name + "_color.webp", onLoad);
    colour.colorSpace = THREE.SRGBColorSpace;
    colour.repeat.set(1 / 4, 1);
    colour.offset.set(1 / 4, 0);
    colour.anisotropy = 8;
    const alpha = textureLoader.load(assets + name + "_alpha.webp", onLoad);
    photoTextures.push(colour, alpha);
    const m = new THREE.MeshStandardMaterial({ map: colour, alphaMap: alpha, alphaTest: 0.5, roughness: 0.7, metalness: 0 });
    photoMaterials.push(m);
    const geometry = new THREE.PlaneGeometry(length * aspect, length);
    geometry.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geometry, m);
    const thing = new THREE.Group();
    thing.add(mesh);
    // Its soft shadow, from the same outline as the photograph's mask.
    const w = length * aspect;
    let mask: HTMLCanvasElement | null = null;
    const repaint = shade(thing, { x0: -w / 2, x1: w / 2, z0: -length / 2, z1: length / 2 }, thickness, 0.9, (c) => {
      if (mask) c.drawImage(mask, -w / 2, -length / 2, w, length);
    });
    new THREE.ImageLoader().load(assets + name + "_alpha.webp", (image) => {
      // The mask is grey; turn it into an outline with that grey as its alpha.
      mask = document.createElement("canvas");
      mask.width = image.width;
      mask.height = image.height;
      const m = mask.getContext("2d")!;
      m.drawImage(image, 0, 0);
      const pixels = m.getImageData(0, 0, mask.width, mask.height);
      for (let i = 0; i < pixels.data.length; i += 4) {
        pixels.data[i + 3] = pixels.data[i];
        pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = 255;
      }
      m.putImageData(pixels, 0, 0);
      repaint();
      onLoad();
    });
    return thing;
  }
  /** Lays a thing at (x, z), `lift` cm above the desk, its front facing the direction (dx, dz). */
  function lay(thing: THREE.Object3D, x: number, z: number, lift: number, dx: number, dz: number) {
    thing.position.set(x, lift, z);
    thing.rotation.y = Math.atan2(-dx, -dz);
  }

  // A green pencil across the mat's top right corner, its tip pointing down towards the middle.
  const PENCIL_LENGTH = 70;
  const pencil = photographed("pencil", FRAMES.pencil, PENCIL_LENGTH, 1.4);
  lay(pencil, 74, -55, 0.3, 0.58, 0.81);
  // The graphite tip, in the pencil's own coordinates, for drawing on the mat.
  const tipPoint = new THREE.Vector3(0, 0, -PENCIL_LENGTH / 2 + 0.6);

  // A 30 cm steel ruler on the mat, lying along the drawing's right edge.
  const rulerCanvas = document.createElement("canvas");
  paintRuler(rulerCanvas);
  const rulerTexture = new THREE.CanvasTexture(rulerCanvas);
  rulerTexture.colorSpace = THREE.SRGBColorSpace;
  rulerTexture.anisotropy = 8;
  const steel = new THREE.MeshStandardMaterial({ color: 0xa9afb5, roughness: 0.38, metalness: 0.85 });
  const rulerTop = new THREE.MeshStandardMaterial({ map: rulerTexture, roughness: 0.42, metalness: 0.7 });
  // Box faces: +x, -x, +y (top), -y, +z, -z.
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(32, 0.12, 3), [steel, steel, rulerTop, steel, steel, steel]);
  ruler.rotation.y = 0.73;
  ruler.scale.set(RULER_SCALE, 1.5, RULER_SCALE);
  ruler.position.set(37, 0.38, 13);
  shade(ruler, { x0: -16, x1: 16, z0: -1.5, z1: 1.5 }, 0.9, 0.85, (c) => roundRect(c, 32, 3, 0.2));

  // --- The rest of the desk. ---
  /** The caliper and the cube are drawn larger than life, like the rest of the desk. */
  const S = 2.2;
  const extras: THREE.Material[] = [];
  const material = (params: THREE.MeshStandardMaterialParameters) => {
    const m = new THREE.MeshStandardMaterial(params);
    extras.push(m);
    return m;
  };
  // Fine parallel grooves, for a bump map: filament wound on a spool, or a print's layer lines.
  const groovesCanvas = document.createElement("canvas");
  groovesCanvas.width = 4;
  groovesCanvas.height = 64;
  const gr = groovesCanvas.getContext("2d")!;
  for (let y = 0; y < 64; y++) {
    const v = Math.round(40 + 200 * Math.abs(Math.sin((y / 4) * Math.PI)));
    gr.fillStyle = `rgb(${v},${v},${v})`;
    gr.fillRect(0, y, 4, 1);
  }
  const grooves = new THREE.CanvasTexture(groovesCanvas);
  grooves.wrapS = grooves.wrapT = THREE.RepeatWrapping;
  grooves.repeat.set(1, 2.2);

  // A snap-off utility knife beside the ruler and parallel to it, a little further up and to its
  // right (16 cm along it, 11 cm out), its blade pointing the same way as the ruler's far end.
  const knife = photographed("cutter", FRAMES.cutter, 57, 2);
  const along = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), ruler.rotation.y);
  const aside = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), ruler.rotation.y);
  const knifeAt = ruler.position.clone().addScaledVector(along, 16).addScaledVector(aside, 11);
  lay(knife, knifeAt.x, knifeAt.z, 0.3, along.x, along.z);
  // A pen lying at an angle on the wood at the bottom left, its tip pointing up towards the mat, and an eraser on the mat's top right.
  const pen = photographed("pen", FRAMES.pen, 57, 1.3);
  lay(pen, -66, 0, 0.3, -0.783, 0.623);
  const rubber = photographed("eraser", FRAMES.eraser, 11, 1.4);
  lay(rubber, 88, -23, 0.3, 0.94, 0.34);

  // Spools of filament on the wood left of the mat, under the wordmark, in
  // the project's three colours: cardboard flanges with cut-out windows, the filament wound
  // inside (the violet one half used), and a loose teal end that curls out
  // across the desk.
  // The filament a little deeper than the site's colours, as real plastic is.
  const teal = material({ color: 0x1f8f80, roughness: 0.42 });
  const violet = material({ color: 0x5a45a6, roughness: 0.42 });
  const yellowFilament = material({ color: 0xdcae12, roughness: 0.42 });
  const card = material({ color: 0xa87d52, roughness: 0.9 });
  // Kraft card for the flanges; its UVs are the flange's own cm, 20 across.
  const cardTexture = (label: boolean) => {
    const canvas = document.createElement("canvas");
    paintCard(canvas, label);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.repeat.set(1 / 20, 1 / 20);
    texture.offset.set(0.5, 0.5);
    return texture;
  };
  const plainCard = cardTexture(false);
  const printedCard = cardTexture(true);
  const flangeCard = material({ map: plainCard, roughness: 0.92 });
  const labelCard = material({ map: printedCard, roughness: 0.92 });
  const flangeShape = new THREE.Shape().absarc(0, 0, 10, 0, Math.PI * 2, false);
  flangeShape.holes.push(new THREE.Path().absarc(0, 0, 2.6, 0, Math.PI * 2, true));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    flangeShape.holes.push(new THREE.Path().absarc(Math.cos(a) * 6.4, Math.sin(a) * 6.4, 1.7, 0, Math.PI * 2, true));
  }
  const flangeGeometry = new THREE.ExtrudeGeometry(flangeShape, { depth: 0.25, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2, curveSegments: 32 });
  flangeGeometry.rotateX(-Math.PI / 2);
  const hubGeometry = new THREE.CylinderGeometry(2.6, 2.6, 6.6, 24, 1, true);
  /** A spool lying flat; `full` 0..1 is how much filament is left on it. */
  function makeSpool(colour: THREE.MeshStandardMaterial, full: number) {
    const spool = new THREE.Group();
    const bottom = new THREE.Mesh(flangeGeometry, flangeCard);
    const top = new THREE.Mesh(flangeGeometry, labelCard);
    top.position.y = 6.5;
    const radius = 3.2 + 6.4 * full;
    // The filament wound round and round: a groove for every turn.
    const windings = material({ color: colour.color, roughness: 0.36, bumpMap: grooves, bumpScale: 1.2 });
    const wound = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 6.1, 64), windings);
    wound.position.y = 3.35;
    const hub = new THREE.Mesh(hubGeometry, card);
    hub.position.y = 3.35;
    spool.add(bottom, wound, hub, top);
    return spool;
  }
  const spool = makeSpool(teal, 1);
  spool.scale.setScalar(0.7);
  spool.position.set(-52, 0, -47);
  const violetSpool = makeSpool(violet, 0.45);
  violetSpool.scale.setScalar(0.7);
  violetSpool.position.set(-32, 0, -34);
  const yellowSpool = makeSpool(yellowFilament, 0.8);
  yellowSpool.scale.setScalar(0.7);
  yellowSpool.position.set(-70, 0, -30);
  for (const s of [spool, violetSpool, yellowSpool])
    shade(s, { x0: -10, x1: 10, z0: -10, z1: 10 }, 1.2, 0.6, (c) => {
      c.beginPath();
      c.arc(0, 0, 10, 0, Math.PI * 2);
      c.fill();
    });
  // The loose end: 1.75 mm filament, drawn at the desk's scale.
  const strand = new THREE.CatmullRomCurve3(
    [
      [-44, 3, -44],
      [-36, 0.4, -50],
      [-28, 0.4, -48],
      [-22, 0.4, -54],
      [-15, 0.4, -50],
      [-17, 0.4, -44],
      [-10, 0.4, -41],
    ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );
  const strandMesh = new THREE.Mesh(new THREE.TubeGeometry(strand, 80, 0.2, 6, false), teal);

  // Snipped-off filament ends scattered on the wood round the spools, as on any printing desk.
  const scraps = new THREE.Group();
  const scrapColours = [violet, yellowFilament, teal, violet, yellowFilament];
  const scrapPlaces: [number, number, number, number][] = [
    [-72, -34, 0.4, 4.5],
    [-42, -60, 1.9, 3.2],
    [-25, -14, 2.6, 5.2],
    [-60, -62, 1.1, 2.6],
    [-80, -8, 0.2, 3.6],
  ];
  scrapPlaces.forEach(([x, z, turn, length], i) => {
    const bend = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-length / 2, 0, 0), new THREE.Vector3(0, 0, length * 0.25), new THREE.Vector3(length / 2, 0, 0));
    const scrap = new THREE.Mesh(new THREE.TubeGeometry(bend, 16, 0.2, 6, false), scrapColours[i]);
    scrap.position.set(x, 0.22, z);
    scrap.rotation.y = turn;
    scraps.add(scrap);
  });

  // A digital caliper on the mat under the opening's words: a steel beam with fixed and sliding jaws
  // and a dark display, for measuring the parts a design is made to fit.
  const caliper = new THREE.Group();
  const steelCanvas = document.createElement("canvas");
  paintSteel(steelCanvas);
  const steelTexture = new THREE.CanvasTexture(steelCanvas);
  steelTexture.colorSpace = THREE.SRGBColorSpace;
  steelTexture.anisotropy = 8;
  const steelBright = material({ map: steelTexture, roughness: 0.38, metalness: 0.85 });
  const dark = material({ color: 0x1d2226, roughness: 0.55 });
  // Its display reads the mug's diameter.
  const lcdCanvas = document.createElement("canvas");
  lcdCanvas.width = 256;
  lcdCanvas.height = 112;
  const l = lcdCanvas.getContext("2d")!;
  l.fillStyle = "#a9b8a6";
  l.fillRect(0, 0, 256, 112);
  l.fillStyle = "#1c231d";
  l.font = "700 64px Inter, system-ui, sans-serif";
  l.textAlign = "right";
  l.textBaseline = "middle";
  l.fillText("84.00", 200, 60);
  l.font = "600 26px Inter, system-ui, sans-serif";
  l.fillText("mm", 246, 74);
  const lcdTexture = new THREE.CanvasTexture(lcdCanvas);
  lcdTexture.colorSpace = THREE.SRGBColorSpace;
  lcdTexture.anisotropy = 8;
  const lcd = material({ map: lcdTexture, roughness: 0.3, emissive: 0x1a221b });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(22, 0.35, 1.6), steelBright);
  const fixedJaw = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 5), steelBright);
  fixedJaw.position.set(-10.4, 0, 2.6);
  const slideBody = new THREE.Mesh(new RoundedBoxGeometry(6.5, 1.1, 3.4, 2, 0.3), dark);
  slideBody.position.set(-4.2, 0.5, 0.4);
  const display = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 1.6), lcd);
  display.position.set(-4.2, 1.08, 0.3);
  const slideJaw = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 4.6), steelBright);
  slideJaw.position.set(-7.6, 0, 2.6);
  caliper.add(beam, fixedJaw, slideBody, display, slideJaw);
  caliper.scale.setScalar(S * 0.6);
  caliper.rotation.y = -0.1;
  caliper.position.set(101, 0.3 + 0.2 * S, 14);
  shade(caliper, { x0: -11, x1: 11, z0: -1.4, z1: 5.2 }, 1.4, 0.9, (c) => {
    c.fillRect(-11, -0.8, 22, 1.6);
    c.fillRect(-11, -0.4, 1.2, 5.5);
    c.fillRect(-8.2, -0.4, 1.2, 5.3);
    c.fillRect(-7.45, -1.3, 6.5, 3.4);
  });

  // A square sticky note on the mat, above the drawing, with a pencil sketch of a mug's handle,
  // the first idea of a design.
  const noteCanvas = document.createElement("canvas");
  noteCanvas.width = noteCanvas.height = 512;
  const n = noteCanvas.getContext("2d")!;
  n.fillStyle = "#f7e8a2";
  n.fillRect(0, 0, 512, 512);
  n.strokeStyle = "rgba(90, 80, 40, 0.14)";
  n.lineWidth = 2;
  for (let y = 60; y < 512; y += 40) {
    n.beginPath();
    n.moveTo(24, y);
    n.lineTo(488, y);
    n.stroke();
  }
  n.strokeStyle = "rgba(40, 40, 44, 0.85)";
  n.lineWidth = 6;
  n.lineCap = "round";
  n.lineJoin = "round";
  n.beginPath();
  // The mug's body, a handle on each side, and a few construction strokes.
  n.moveTo(170, 150);
  n.lineTo(176, 380);
  n.quadraticCurveTo(250, 404, 330, 380);
  n.lineTo(338, 150);
  n.moveTo(160, 150);
  n.quadraticCurveTo(252, 130, 348, 150);
  n.moveTo(338, 200);
  n.bezierCurveTo(430, 196, 432, 330, 334, 330);
  n.moveTo(170, 200);
  n.bezierCurveTo(82, 196, 80, 330, 174, 330);
  n.stroke();
  n.lineWidth = 3;
  n.setLineDash([10, 10]);
  n.beginPath();
  n.moveTo(254, 110);
  n.lineTo(254, 420);
  n.stroke();
  n.setLineDash([]);
  n.font = "600 30px Inter, system-ui, sans-serif";
  n.fillStyle = "rgba(40, 40, 44, 0.8)";
  n.fillText("Ø 84", 214, 460);
  const noteTexture = new THREE.CanvasTexture(noteCanvas);
  noteTexture.colorSpace = THREE.SRGBColorSpace;
  noteTexture.anisotropy = 8;
  const noteMaterial = material({ map: noteTexture, roughness: 0.9 });
  const note = new THREE.Mesh(new THREE.BoxGeometry(14, 0.08, 14), [noteMaterial, noteMaterial, noteMaterial, noteMaterial, noteMaterial, noteMaterial]);
  note.rotation.y = 0.22;
  // Half as large again, so the sketch reads.
  note.scale.set(1.5, 1, 1.5);
  note.position.set(-6.7, 0.36, -42.9);
  shade(note, { x0: -7, x1: 7, z0: -7, z1: 7 }, 0.2, 0.6, (c) => c.fillRect(-7, -7, 14, 14));

  // A bag of coffee on the wood at the bottom left, under the frosted card, kraft paper with a dark label and a
  // folded top: the morning the story ends with is waiting.
  const coffeeCanvas = document.createElement("canvas");
  coffeeCanvas.width = 400;
  coffeeCanvas.height = 600;
  const k = coffeeCanvas.getContext("2d")!;
  k.fillStyle = "#b98f62";
  k.fillRect(0, 0, 400, 600);
  for (let i = 0; i < 900; i++) {
    k.fillStyle = `rgba(${i % 2 ? "90,60,30" : "235,205,160"},${((i * 13) % 7) / 100})`;
    k.fillRect((i * 151) % 400, (i * 263) % 600, 2 + (i % 5), 1);
  }
  // The folded top, darker.
  k.fillStyle = "rgba(70, 45, 25, 0.25)";
  k.fillRect(0, 0, 400, 70);
  k.fillStyle = "#2a1d16";
  k.fillRect(48, 210, 304, 240);
  // A coffee bean drawn on the label.
  k.fillStyle = "#c79a5b";
  k.beginPath();
  k.ellipse(200, 300, 40, 56, 0.4, 0, Math.PI * 2);
  k.fill();
  k.strokeStyle = "#2a1d16";
  k.lineWidth = 7;
  k.beginPath();
  k.moveTo(185, 255);
  k.bezierCurveTo(222, 285, 176, 318, 214, 346);
  k.stroke();
  k.fillStyle = "#e9dcc5";
  k.font = "700 30px Inter, system-ui, sans-serif";
  k.textAlign = "center";
  k.fillText("· 250 g ·", 200, 410);
  const coffeeTexture = new THREE.CanvasTexture(coffeeCanvas);
  coffeeTexture.colorSpace = THREE.SRGBColorSpace;
  coffeeTexture.anisotropy = 8;
  const kraft = material({ color: 0xb98f62, roughness: 0.95 });
  const coffeeFront = material({ map: coffeeTexture, roughness: 0.92 });
  // Lying flat: the top face (+y) carries the label.
  const coffee = new THREE.Mesh(new THREE.BoxGeometry(12, 4.5, 19, 16, 2, 24), [kraft, kraft, coffeeFront, kraft, kraft, kraft]);
  // A soft, pillowy bag rather than a box: round the top a little, and crinkle the paper.
  const bag = coffee.geometry.getAttribute("position");
  for (let i = 0; i < bag.count; i++) {
    const [x, y, z] = [bag.getX(i), bag.getY(i), bag.getZ(i)];
    const crinkle = Math.sin(x * 2.1 + z * 1.3) * Math.sin(z * 1.7 - x) * 0.14;
    bag.setY(i, y + crinkle - (y > 0 ? (Math.abs(x) / 6) ** 2 * 1.1 + (Math.abs(z) / 9.5) ** 4 * 0.8 : 0));
  }
  coffee.geometry.computeVertexNormals();
  coffee.rotation.y = 0.5;
  coffee.position.set(-49, 2.25, 10);
  shade(coffee, { x0: -6, x1: 6, z0: -9.5, z1: 9.5 }, 2.5, 0.8, (c) => roundRect(c, 12, 19, 2));

  // A calibration cube, the first thing every new printer prints, beside the drawing's right corner.
  const printedTeal = material({ color: 0x2aa898, roughness: 0.42, bumpMap: grooves, bumpScale: 0.8 });
  const cube = new THREE.Mesh(new RoundedBoxGeometry(2, 2, 2, 2, 0.1), printedTeal);
  cube.scale.setScalar(S);
  cube.rotation.y = 0.5;
  cube.position.set(79, 0.3 + S, -27.8);
  shade(cube, { x0: -1, x1: 1, z0: -1, z1: 1 }, 1.6, 0.85, (c) => roundRect(c, 2, 2, 0.15));

  // Three paper clips on the wood at the top left.
  const clips = [
    [-70, -55, 0.62],
    [-84, -40, 0.62 - 1.55],
    [-58, -66, 0.62 - 2.65],
  ].map(([x, z, turn], i) => {
    const clip = photographed(`paperclip${i + 1}`, FRAMES.paperclip, 23, 0.15);
    clip.position.set(x, 0.05, z);
    clip.rotation.y = turn;
    return clip;
  });

  // Each shadow's thing rests where it now lies.
  for (const s of shades) s.rest = s.thing.position.y;
  placeShades();

  // Everything on the desk leans away from the pointer and drops in at the start.
  const props = createDeskProps();
  const size = new THREE.Vector3();
  const addProp = (o: THREE.Object3D) => {
    o.updateMatrixWorld(true);
    new THREE.Box3().setFromObject(o).getSize(size);
    props.add(o, Math.max(size.x, size.z) / 2);
  };
  void loadScans(object, onLoad, addProp);
  const extrasOnDesk = [knife, pen, rubber, ...clips, spool, violetSpool, yellowSpool, strandMesh, scraps, caliper, note, coffee, cube];
  for (const o of extrasOnDesk) {
    o.traverse((m) => {
      if ((m as THREE.Mesh).isMesh) m.castShadow = m.receiveShadow = true;
    });
  }
  object.add(...extrasOnDesk);

  ruler.castShadow = true;
  object.add(pencil, ruler);

  // Invisible handles a little larger than each item, so they are easy to grab.
  const grip = new THREE.MeshBasicMaterial({ visible: false });
  const pencilGrip = new THREE.Mesh(new THREE.BoxGeometry(7, 3, PENCIL_LENGTH), grip);
  pencil.add(pencilGrip);
  const rulerGrip = new THREE.Mesh(new THREE.BoxGeometry(33, 2, 5), grip);
  ruler.add(rulerGrip);
  const items: DeskItem[] = [
    { kind: "pencil", object: pencil },
    { kind: "ruler", object: ruler },
    { kind: "knife", object: knife },
  ];
  for (const o of [pencil, ruler, knife, pen, rubber, ...clips, spool, violetSpool, yellowSpool, caliper, note, coffee, cube, ...scraps.children]) addProp(o);
  const rest = new Map(items.map((i) => [i, i.object.position.y]));
  const lift = new Map(items.map((i) => [i, 0]));
  let hovered: DeskItem | null = null;
  let held: DeskItem | null = null;
  // Where the pencil's tip was on the mat's canvas, while it draws.
  let lastTip: { x: number; y: number } | null = null;
  const tipWorld = new THREE.Vector3();
  const local = new THREE.Vector3();

  /** The pencil's tip on the desk photograph, in pixels. */
  function tipOnMat() {
    pencil.updateMatrixWorld(true);
    pencil.localToWorld(tipWorld.copy(tipPoint));
    object.worldToLocal(tipWorld);
    const p = onPhoto(tipWorld.x, tipWorld.z);
    return { x: p.u, y: p.v };
  }

  const materials = [grip, ...extras, ...photoMaterials, deskMaterial, steel, rulerTop];
  let opaque = true;

  return {
    object,
    items,
    setHover(item) {
      hovered = item;
    },
    setHeld(item) {
      held = item;
      props.hold(item?.object ?? null);
      lastTip = item?.kind === "pencil" ? tipOnMat() : null;
    },
    moveTo(item, point) {
      object.worldToLocal(local.copy(point));
      item.object.position.x = local.x;
      item.object.position.z = local.z;
      props.placed(item.object);
      if (item !== held || item.kind !== "pencil" || !lastTip) return;
      // A soft teal pencil line on the mat, from the last tip position to this one.
      const now = tipOnMat();
      const c = baseContext;
      c.strokeStyle = "rgba(60, 194, 176, 0.85)";
      c.lineWidth = 0.35 / BASE_CM;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(lastTip.x, lastTip.y);
      c.lineTo(now.x, now.y);
      c.stroke();
      baseTexture.needsUpdate = true;
      lastTip = now;
    },
    topY() {
      return object.position.y + 0.3;
    },
    setPointer(point) {
      props.setPointer(point ? object.worldToLocal(local.copy(point)) : null, performance.now());
    },
    startEntrance(delay) {
      props.startEntrance(delay);
    },
    update(dt) {
      let moving = false;
      props.begin();
      for (const item of items) {
        const target = item === held ? 2.4 : item === hovered ? 0.9 : 0;
        const now = lift.get(item)!;
        const next = Math.abs(target - now) < 0.01 ? target : now + (target - now) * (1 - Math.exp(-12 * dt));
        lift.set(item, next);
        item.object.position.y = rest.get(item)! + next;
        moving ||= next !== target;
      }
      const propsMoving = props.end(dt);
      placeShades();
      // The loose end of filament comes with its spool.
      strandMesh.visible = spool.visible;
      return propsMoving || moving;
    },
    setAmount(amount) {
      object.visible = amount > 0.001;
      const nowOpaque = amount >= 1;
      for (const m of materials) {
        m.opacity = amount;
        if (opaque !== nowOpaque) {
          m.transparent = !nowOpaque;
          m.needsUpdate = true;
        }
      }
      opaque = nowOpaque;
      shown = amount;
      placeShades();
    },
    setTheme() {
      // The desk looks the same in every theme.
    },
    dispose() {
      object.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      for (const m of materials) m.dispose();
      baseTexture.dispose();
      photoTextures.forEach((t) => t.dispose());
      grooves.dispose();
      lcdTexture.dispose();
      rulerTexture.dispose();
      steelTexture.dispose();
      plainCard.dispose();
      printedCard.dispose();
      for (const s of shades) {
        s.mesh.material.alphaMap?.dispose();
        s.mesh.material.dispose();
      }
    },
  };
}
