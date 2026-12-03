// The opening desk: a self-healing cutting mat under the printer's drawing,
// with a paper clip, a pencil, filament spools, a caliper and pliers on the
// wood, and a pen, a ruler, a knife and a plant on the mat, seen from above
// as the story begins. The
// project's wordmark is printed large along the mat's edge, as mats carry
// their maker's name. Everything is painted on canvases; no image files.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Theme } from "../theme/theme";
import { createDeskProps } from "./deskProps";

/** Mat size in cm (the scene's units): large enough to fill the screen from above, like a big studio mat. */
const MAT_W = 250;
const MAT_D = 180;
/** Canvas pixels per cm. */
const PX = 8;
/** One square of the mat's grid, in cm: large, so the mat reads as if seen up close. */
const CELL = 5.5;
/** The pencil is drawn large, so it reads from above and invites a touch. */
const PENCIL_SCALE = 3.2;
const RULER_SCALE = 1.7;
/** The mat sits right of the middle, so the wooden desk shows under the opening text on the left and below it. */
const MAT_X = 106;
const MAT_Z = -62;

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

/**
 * A self-healing cutting mat, as studios use: soft sage green with a faint
 * mottled texture, a cream grid of large squares, millimetre ticks and
 * numbers along the bottom and left edges, and rounded corners. The grid is
 * drawn large, so from the opening camera it reads like a mat seen up close.
 */
function paintMat(canvas: HTMLCanvasElement) {
  canvas.width = MAT_W * PX;
  canvas.height = MAT_D * PX;
  const c = canvas.getContext("2d")!;
  const W = canvas.width;
  const H = canvas.height;
  c.fillStyle = "#64705a";
  c.fillRect(0, 0, W, H);
  // A faint mottle, like the mat's rubbery surface.
  for (let i = 0; i < 9000; i++) {
    const x = (i * 7919) % W;
    const y = (i * 104729) % H;
    const tone = (i * 37) % 11;
    c.fillStyle = tone < 5 ? `rgba(10, 30, 16, ${0.04 + tone * 0.008})` : `rgba(180, 210, 170, ${0.02 + (tone - 5) * 0.005})`;
    c.fillRect(x, y, 2 + (i % 4), 2 + ((i >> 2) % 3));
  }
  // The grid: one square every CELL cm, inside a margin left for the numbers.
  const cell = CELL * PX;
  const left = 3.4 * cell * 0.5;
  const bottom = H - 3.4 * cell * 0.5;
  const line = "rgba(240, 240, 228, 0.55)";
  c.strokeStyle = line;
  c.lineWidth = Math.max(1.2, PX * 0.14);
  c.beginPath();
  for (let x = left; x <= W - cell * 0.3; x += cell) {
    c.moveTo(x, 0);
    c.lineTo(x, bottom);
  }
  for (let y = bottom; y >= 0; y -= cell) {
    c.moveTo(left, y);
    c.lineTo(W, y);
  }
  c.stroke();
  // Ticks along the bottom and left edges, ten to a square, every fifth longer.
  c.lineWidth = Math.max(1.5, PX * 0.22);
  c.beginPath();
  for (let i = 0; left + (i * cell) / 10 <= W; i++) {
    const x = left + (i * cell) / 10;
    const length = i % 10 === 0 ? cell * 0.32 : i % 5 === 0 ? cell * 0.22 : cell * 0.13;
    c.moveTo(x, bottom);
    c.lineTo(x, bottom + length);
  }
  for (let i = 0; bottom - (i * cell) / 10 >= 0; i++) {
    const y = bottom - (i * cell) / 10;
    const length = i % 10 === 0 ? cell * 0.32 : i % 5 === 0 ? cell * 0.22 : cell * 0.13;
    c.moveTo(left, y);
    c.lineTo(left - length, y);
  }
  c.stroke();
  // Numbers: 0, 10, 20… under the bottom edge, and turned along the left edge.
  c.fillStyle = line;
  c.font = `500 ${cell * 0.36}px "Inter Variable", Inter, system-ui, sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "top";
  for (let i = 0; left + i * cell <= W - cell * 0.4; i++) c.fillText(String(i * 10), left + i * cell, bottom + cell * 0.42);
  c.save();
  c.translate(left - cell * 0.62, 0);
  c.rotate(-Math.PI / 2);
  c.textBaseline = "middle";
  for (let i = 0; bottom - i * cell >= cell * 0.4; i++) c.fillText(String(i * 10), -(bottom - i * cell), 0);
  c.restore();
  // The project's wordmark, large and faint, as mats carry their maker's name.
  c.fillStyle = "rgba(232, 236, 214, 0.07)";
  c.font = `800 ${cell * 3.2}px "Inter Variable", Inter, system-ui, sans-serif`;
  c.textAlign = "right";
  c.textBaseline = "alphabetic";
  c.fillText("3D CARE", W - cell * 0.8, bottom - cell * 0.6);
}

/** Millimetre ticks on a steel ruler, 30 cm long. */
function paintRuler(canvas: HTMLCanvasElement) {
  canvas.width = 1200;
  canvas.height = 120;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#c9ced2";
  c.fillRect(0, 0, 1200, 120);
  c.fillStyle = "#2a2f33";
  for (let mm = 0; mm <= 300; mm++) {
    const x = 0 + mm * 4;
    const length = mm % 10 === 0 ? 46 : mm % 5 === 0 ? 30 : 18;
    c.fillRect(x, 0, 1.5, length);
  }
  c.font = "600 22px Inter, system-ui, sans-serif";
  c.textAlign = "center";
  for (let cm = 1; cm < 30; cm++) c.fillText(String(cm), cm * 40, 74);
}

/**
 * Photographed surfaces for the desk (CC0, Poly Haven): "Mocha Oak Veneer"
 * for the wood, and the fine surface of "Rubber Tiles" for the mat. They
 * load after the desk appears; `onLoad` asks for a new frame.
 */
function loadSurfaces(onLoad: () => void) {
  const base = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/textures/`;
  const loader = new THREE.TextureLoader();
  const load = (name: string, colour: boolean, repeat: number) => {
    const texture = loader.load(base + name + ".webp", onLoad);
    if (colour) texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat, repeat);
    texture.anisotropy = 8;
    return texture;
  };
  return {
    // The desk is 9 m by 6 m; one tile of veneer covers about 1.2 m.
    oakColor: load("oak_color", true, 1),
    oakNormal: load("oak_normal", false, 1),
    oakRough: load("oak_rough", false, 1),
    // The mat's own UVs are in cm: one tile of rubber surface every 18 cm.
    matNormal: load("mat_normal", false, 1 / 18),
    matRough: load("mat_rough", false, 1 / 18),
  };
}

/**
 * Photo-scanned objects on the desk (CC0, Poly Haven): a blue pen and an
 * eraser from "Stationery Supplies" on the mat's top right, a pair of pliers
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
  loader.load(base + "stationery_supplies/stationery_supplies.gltf", (gltf) => {
    const pick = (name: string) => {
      const node = gltf.scene.getObjectByName(name)!;
      node.position.set(0, 0, 0);
      const holder = new THREE.Group();
      holder.add(layDown(node));
      return holder;
    };
    // The pen larger still, so it reads from above across the mat's corner.
    place(pick("stationery_supplies_pen_blue"), 74, -55, -0.95, 0.3, 2.4);
    place(pick("stationery_supplies_eraser"), 88, -23, -0.35, 0.3);
    onLoad();
  });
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
  const surfaces = loadSurfaces(onLoad);
  const object = new THREE.Group();
  object.position.y = floorY;

  const matCanvas = document.createElement("canvas");
  paintMat(matCanvas);
  const matTexture = new THREE.CanvasTexture(matCanvas);
  matTexture.colorSpace = THREE.SRGBColorSpace;
  matTexture.anisotropy = 8;
  // Painted colour and grid, with the real rubber's fine bumps and sheen.
  const matMaterial = new THREE.MeshStandardMaterial({
    map: matTexture,
    normalMap: surfaces.matNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughnessMap: surfaces.matRough,
    roughness: 1,
    metalness: 0,
  });
  // A slab with rounded corners; its top face shows the painted mat.
  const matShape = new THREE.Shape();
  const R = 7;
  matShape.moveTo(R, 0);
  matShape.lineTo(MAT_W - R, 0);
  matShape.quadraticCurveTo(MAT_W, 0, MAT_W, R);
  matShape.lineTo(MAT_W, MAT_D - R);
  matShape.quadraticCurveTo(MAT_W, MAT_D, MAT_W - R, MAT_D);
  matShape.lineTo(R, MAT_D);
  matShape.quadraticCurveTo(0, MAT_D, 0, MAT_D - R);
  matShape.lineTo(0, R);
  matShape.quadraticCurveTo(0, 0, R, 0);
  const matGeometry = new THREE.ExtrudeGeometry(matShape, { depth: 0.3, bevelEnabled: false, curveSegments: 10 });
  // Shape coordinates are in cm; the texture spans the whole mat.
  matTexture.repeat.set(1 / MAT_W, 1 / MAT_D);
  // Lie it flat, its far edge (the canvas's top) away from the camera, centred.
  matGeometry.rotateX(-Math.PI / 2);
  matGeometry.translate(-MAT_W / 2, -0.15, MAT_D / 2);
  const mat = new THREE.Mesh(matGeometry, matMaterial);
  mat.position.set(MAT_X, 0.15, MAT_Z);
  mat.receiveShadow = true;
  object.add(mat);

  // The wooden desk under the mat, reaching past every edge of the screen.
  // Photographed oak veneer, lightened to a soft honey colour.
  const deskMaterial = new THREE.MeshStandardMaterial({
    map: surfaces.oakColor,
    color: 0xe3cab9,
    normalMap: surfaces.oakNormal,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughnessMap: surfaces.oakRough,
    roughness: 0.9,
    metalness: 0,
  });
  for (const t of [surfaces.oakColor, surfaces.oakNormal, surfaces.oakRough]) t.repeat.set(900 / 120, 600 / 120);
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(900, 600), deskMaterial);
  desk.rotation.x = -Math.PI / 2;
  desk.position.set(MAT_X - 120, -0.02, MAT_Z);
  desk.receiveShadow = true;
  object.add(desk);

  // A dark graphite pencil, with a ferrule and an eraser, lying at an angle.
  const pencil = new THREE.Group();
  const pencilBody = new THREE.MeshStandardMaterial({ color: 0x3a3b3e, roughness: 0.5 });
  const woodMaterial = new THREE.MeshStandardMaterial({ color: 0xe2b98a, roughness: 0.8 });
  const graphite = new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.4, metalness: 0.3 });
  const ferruleMaterial = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: 0.3, metalness: 1 });
  const eraserMaterial = new THREE.MeshStandardMaterial({ color: 0xff8f7a, roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 16, 6), pencilBody);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.42, 2.2, 6), woodMaterial);
  cone.position.y = 9.1;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.5, 6), graphite);
  tip.position.y = 10.45;
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.2, 12), ferruleMaterial);
  ferrule.position.y = -8.6;
  const eraser = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1, 12), eraserMaterial);
  eraser.position.y = -9.7;
  pencil.add(body, cone, tip, ferrule, eraser);
  // On the wood at the bottom left, its tip pointing up towards the mat.
  pencil.rotation.set(0, -2.47, Math.PI / 2);
  // Large on the desk, so it reads from above and invites a touch.
  pencil.scale.setScalar(PENCIL_SCALE);
  pencil.position.set(-66, 0.42 * PENCIL_SCALE, 0);
  // The graphite tip, in the pencil's own coordinates, for drawing on the mat.
  const tipPoint = new THREE.Vector3(0, 10.7, 0);

  // A 30 cm steel ruler on the mat, lying along the drawing's right edge.
  const rulerCanvas = document.createElement("canvas");
  paintRuler(rulerCanvas);
  const rulerTexture = new THREE.CanvasTexture(rulerCanvas);
  rulerTexture.colorSpace = THREE.SRGBColorSpace;
  rulerTexture.anisotropy = 8;
  const steel = new THREE.MeshStandardMaterial({ color: 0xbfc5ca, roughness: 0.35, metalness: 0.9 });
  const rulerTop = new THREE.MeshStandardMaterial({ map: rulerTexture, roughness: 0.4, metalness: 0.6 });
  // Box faces: +x, -x, +y (top), -y, +z, -z.
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(32, 0.12, 3), [steel, steel, rulerTop, steel, steel, steel]);
  ruler.rotation.y = 0.73;
  ruler.scale.set(RULER_SCALE, 1.5, RULER_SCALE);
  ruler.position.set(37, 0.38, 13);

  // --- The rest of the desk. ---
  /** The knife is drawn at the same larger-than-life scale. */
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

  // A snap-off utility knife, lying across the bottom right corner, its blade
  // towards the middle: an orange body with a grey grip, a slider on top and
  // a segmented steel blade.
  const knife = new THREE.Group();
  const orange = material({ color: 0xf08a24, roughness: 0.35 });
  const greyGrip = material({ color: 0x4a4f55, roughness: 0.8 });
  const blade = material({ color: 0xd9dde1, roughness: 0.22, metalness: 1 });
  const bladeLines = material({ color: 0x7d838a, roughness: 0.4, metalness: 0.8 });
  // Moulded plastic: every edge softly rounded.
  const knifeBody = new THREE.Mesh(new RoundedBoxGeometry(14, 1.3, 2.4, 3, 0.5), orange);
  const knifeGrip = new THREE.Mesh(new RoundedBoxGeometry(6.5, 1.36, 2.46, 3, 0.5), greyGrip);
  knifeGrip.position.x = -3.2;
  const slider = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.5, 1.2, 2, 0.2), greyGrip);
  slider.position.set(2.2, 0.85, 0);
  // The blade comes out of the front, cut at an angle; its snap-off lines are thin dark strips.
  const bladeShape = new THREE.Shape([new THREE.Vector2(0, -0.8), new THREE.Vector2(4.2, -0.8), new THREE.Vector2(5.2, 0.8), new THREE.Vector2(0, 0.8)]);
  const bladeMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(bladeShape, { depth: 0.08, bevelEnabled: false }), blade);
  bladeMesh.rotation.x = -Math.PI / 2;
  bladeMesh.position.set(7, 0.2, 0.15);
  knife.add(knifeBody, knifeGrip, slider, bladeMesh);
  for (let i = 0; i < 4; i++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 1.7), bladeLines);
    line.position.set(7.9 + i * 1, 0.27, 0.05);
    line.rotation.y = -0.55;
    knife.add(line);
  }
  knife.scale.setScalar(S * 1.35);
  knife.rotation.y = 2.5;
  knife.position.set(102, 0.3 + 0.65 * S * 1.35, 36);


  // Spools of filament on the wood left of the mat, under the wordmark, in
  // the project's three colours: cardboard flanges with cut-out windows, the filament wound
  // inside (the violet one half used), and a loose teal end that curls out
  // across the desk.
  const teal = material({ color: 0x2aa898, roughness: 0.42 });
  const violet = material({ color: 0x6f52c9, roughness: 0.42 });
  const yellowFilament = material({ color: 0xf5c400, roughness: 0.42 });
  const card = material({ color: 0xbe9364, roughness: 0.9 });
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
    const bottom = new THREE.Mesh(flangeGeometry, card);
    const top = new THREE.Mesh(flangeGeometry, card);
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
  const steelBright = material({ color: 0xcfd4d8, roughness: 0.25, metalness: 1 });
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
  note.position.set(-6.7, 0.36, -42.9);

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

  // A calibration cube, the first thing every new printer prints, beside the drawing's right corner.
  const printedTeal = material({ color: 0x2aa898, roughness: 0.42, bumpMap: grooves, bumpScale: 0.8 });
  const cube = new THREE.Mesh(new RoundedBoxGeometry(2, 2, 2, 2, 0.1), printedTeal);
  cube.scale.setScalar(S);
  cube.rotation.y = 0.5;
  cube.position.set(79, 0.3 + S, -27.8);

  // A steel paper clip on the wood at the top left.
  const clipPath: THREE.Vector3[] = [];
  const line = (x0: number, z0: number, x1: number, z1: number) => {
    for (let i = 0; i < 8; i++) clipPath.push(new THREE.Vector3(x0 + ((x1 - x0) * i) / 8, 0, z0 + ((z1 - z0) * i) / 8));
  };
  const arc = (cx: number, cz: number, r: number, from: number, to: number) => {
    for (let i = 0; i < 12; i++) {
      const a = from + ((to - from) * i) / 12;
      clipPath.push(new THREE.Vector3(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r));
    }
  };
  // The wire's three straight runs, joined by its three bends.
  line(3, -0.25, 9, -0.25);
  arc(9, 0.3, 0.55, -Math.PI / 2, Math.PI / 2);
  line(9, 0.85, 1, 0.85);
  arc(1, -0.05, 0.9, Math.PI / 2, (Math.PI * 3) / 2);
  line(1, -0.95, 10.2, -0.95);
  arc(10.2, 0.3, 1.25, -Math.PI / 2, Math.PI / 2);
  line(10.2, 1.55, 2.6, 1.55);
  clipPath.push(new THREE.Vector3(2.6, 0, 1.55));
  const clip = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(clipPath), 240, 0.08, 8, false),
    material({ color: 0xd6dadf, roughness: 0.22, metalness: 1 }),
  );
  clip.scale.setScalar(1.9);
  clip.rotation.y = -0.95;
  clip.position.set(-76, 0.16, -64);

  // Everything on the desk leans away from the pointer and drops in at the start.
  const props = createDeskProps();
  const size = new THREE.Vector3();
  const addProp = (o: THREE.Object3D) => {
    o.updateMatrixWorld(true);
    new THREE.Box3().setFromObject(o).getSize(size);
    props.add(o, Math.max(size.x, size.z) / 2);
  };
  void loadScans(object, onLoad, addProp);
  const extrasOnDesk = [knife, clip, spool, violetSpool, yellowSpool, strandMesh, scraps, caliper, note, coffee, cube];
  for (const o of extrasOnDesk) {
    o.traverse((m) => {
      if ((m as THREE.Mesh).isMesh) m.castShadow = m.receiveShadow = true;
    });
  }
  object.add(...extrasOnDesk);

  for (const mesh of [body, cone, tip, ferrule, eraser, ruler]) mesh.castShadow = true;
  object.add(pencil, ruler);

  // Invisible handles a little larger than each item, so they are easy to grab.
  const grip = new THREE.MeshBasicMaterial({ visible: false });
  const pencilGrip = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 22, 8), grip);
  pencil.add(pencilGrip);
  const rulerGrip = new THREE.Mesh(new THREE.BoxGeometry(33, 2, 5), grip);
  ruler.add(rulerGrip);
  const items: DeskItem[] = [
    { kind: "pencil", object: pencil },
    { kind: "ruler", object: ruler },
    { kind: "knife", object: knife },
  ];
  for (const o of [pencil, ruler, knife, clip, spool, violetSpool, yellowSpool, caliper, note, coffee, cube, ...scraps.children]) addProp(o);
  const rest = new Map(items.map((i) => [i, i.object.position.y]));
  const lift = new Map(items.map((i) => [i, 0]));
  let hovered: DeskItem | null = null;
  let held: DeskItem | null = null;
  // Where the pencil's tip was on the mat's canvas, while it draws.
  let lastTip: { x: number; y: number } | null = null;
  const tipWorld = new THREE.Vector3();
  const local = new THREE.Vector3();

  /** The pencil's tip on the mat's canvas, in pixels. */
  function tipOnMat() {
    pencil.updateMatrixWorld(true);
    pencil.localToWorld(tipWorld.copy(tipPoint));
    mat.worldToLocal(tipWorld);
    return { x: (tipWorld.x + MAT_W / 2) * PX, y: (tipWorld.z + MAT_D / 2) * PX };
  }

  const materials = [grip, ...extras, matMaterial, deskMaterial, pencilBody, woodMaterial, graphite, ferruleMaterial, eraserMaterial, steel, rulerTop];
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
      const c = matCanvas.getContext("2d")!;
      c.strokeStyle = "rgba(60, 194, 176, 0.85)";
      c.lineWidth = 0.35 * PX;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(lastTip.x, lastTip.y);
      c.lineTo(now.x, now.y);
      c.stroke();
      matTexture.needsUpdate = true;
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
    },
    setTheme() {
      // The desk looks the same in every theme.
    },
    dispose() {
      object.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      for (const m of materials) m.dispose();
      matTexture.dispose();
      grooves.dispose();
      lcdTexture.dispose();
      rulerTexture.dispose();
      Object.values(surfaces).forEach((t) => t.dispose());
    },
  };
}
