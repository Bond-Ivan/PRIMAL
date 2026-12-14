import type { LeafPlane } from "./config";

export type LeafAsset = "01" | "02" | "04" | "06";
export type LeafPath = "fall" | "cross" | "arc";

export interface LeafSpec {
  id: number;
  plane: LeafPlane;
  slot: number;
  asset: LeafAsset;
  path: LeafPath;
  age: number;
  lifetime: number;
  lane: number;
  direction: number;
  sway: number;
  frequency: number;
  phase: number;
  rotation: number;
  spin: number;
  visibleSize: number;
  opacity: number;
  cycle: number;
}

export interface LeafPose {
  x: number;
  y: number;
  angle: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
}

const planes: LeafPlane[] = [
  "far",
  "middle",
  "far",
  "foreground",
  "middle",
  "far",
  "middle",
  "foreground",
  "middle",
  "foreground",
];
const assets: LeafAsset[] = [
  "02",
  "01",
  "04",
  "06",
  "02",
  "02",
  "04",
  "01",
  "01",
  "06",
];
const paths: LeafPath[] = [
  "fall",
  "cross",
  "arc",
  "cross",
  "fall",
  "cross",
  "arc",
  "fall",
  "cross",
  "arc",
];
const visibleLongSide: Record<LeafAsset, number> = {
  "01": 966 / 1536,
  "02": 784 / 1536,
  "04": 1215 / 1175,
  "06": 1160 / 1774,
};

function fraction(value: number) {
  const x = Math.sin(value * 127.1 + 74.7) * 43758.5453;
  return x - Math.floor(x);
}

export function configureLeaf(spec: LeafSpec, cycle: number) {
  const seed = spec.id * 17 + cycle * 47 + 1;
  spec.cycle = cycle;
  spec.lifetime = 15 + fraction(seed + 1) * 13;
  spec.lane = 0.53 + fraction(seed + 2) * 0.52;
  spec.direction = fraction(seed + 3) > 0.5 ? 1 : -1;
  spec.sway = 0.014 + fraction(seed + 4) * 0.03;
  spec.frequency = 0.65 + fraction(seed + 5) * 0.8;
  spec.phase = fraction(seed + 6) * Math.PI * 2;
  spec.rotation = (fraction(seed + 7) - 0.5) * 64;
  spec.spin = (fraction(seed + 8) - 0.5) * 4.5;
  const band =
    spec.plane === "far"
      ? [15, 28]
      : spec.plane === "middle"
        ? [34, 58]
        : [68, 105];
  spec.visibleSize = band[0] + fraction(seed + 9) * (band[1] - band[0]);
  spec.opacity = 0.6 + fraction(seed + 10) * 0.36;
  return spec;
}

export function createLeafSpecs(): LeafSpec[] {
  const slots = { far: 0, middle: 0, foreground: 0 };
  return planes.map((plane, id) => {
    const spec: LeafSpec = {
      id,
      plane,
      slot: slots[plane]++,
      asset: assets[id],
      path: paths[id],
      age: 0,
      lifetime: 1,
      lane: 0,
      direction: 1,
      sway: 0,
      frequency: 0,
      phase: 0,
      rotation: 0,
      spin: 0,
      visibleSize: 0,
      opacity: 0,
      cycle: 0,
    };
    configureLeaf(spec, 0);
    spec.age = fraction(id * 23 + 7) * spec.lifetime;
    return spec;
  });
}

export function advanceLeaf(spec: LeafSpec, deltaSeconds: number) {
  spec.age += Math.min(0.05, Math.max(0, deltaSeconds));
  if (spec.age >= spec.lifetime) {
    spec.age -= spec.lifetime;
    configureLeaf(spec, spec.cycle + 1);
  }
}

export function leafImageWidth(spec: LeafSpec, mobileScale: number) {
  return (spec.visibleSize * mobileScale) / visibleLongSide[spec.asset];
}

export function updateLeafPose(
  spec: LeafSpec,
  width: number,
  height: number,
  elapsed: number,
  wind: number,
  pointerX: number,
  pointerY: number,
  scrollShift: number,
  pose: LeafPose,
) {
  const progress = spec.age / spec.lifetime;
  const wave = Math.sin(spec.age * spec.frequency + spec.phase);
  let x: number;
  let y: number;
  if (spec.path === "fall") {
    x = spec.lane + spec.direction * progress * 0.16 + wave * spec.sway;
    y = -0.18 + progress * 1.42;
  } else if (spec.path === "cross") {
    x = spec.direction > 0 ? -0.2 + progress * 1.42 : 1.2 - progress * 1.42;
    y = spec.lane - 0.16 + progress * 0.08 + wave * spec.sway * 1.5;
  } else {
    x = spec.direction > 0 ? -0.15 + progress * 1.32 : 1.15 - progress * 1.32;
    y = -0.16 + progress * 1.38 - Math.sin(progress * Math.PI) * 0.12;
  }
  const depth = spec.plane === "far" ? 0.2 : spec.plane === "middle" ? 0.55 : 1;
  const windDrift = wind * depth * 23;
  pose.x = x * width + windDrift + pointerX * depth * 36 + scrollShift * depth;
  pose.y =
    y * height +
    Math.sin(elapsed * 0.38 + spec.phase) * depth * 6 +
    pointerY * depth * 17;
  pose.angle =
    spec.rotation +
    spec.spin * spec.age +
    wave * (spec.plane === "foreground" ? 15 : 11);
  pose.scaleX = 0.72 + Math.sin(spec.age * 0.76 + spec.phase) * 0.18;
  pose.scaleY = 0.93 + Math.sin(spec.age * 0.53 + spec.phase) * 0.06;
  const fadeIn = Math.min(1, progress / 0.11);
  const fadeOut = Math.min(1, (1 - progress) / 0.1);
  pose.opacity =
    spec.opacity *
    Math.max(0, Math.min(fadeIn, fadeOut)) *
    (x < -0.17 || x > 1.18 || y < -0.17 || y > 1.18 ? 0 : 1);
  return pose;
}
