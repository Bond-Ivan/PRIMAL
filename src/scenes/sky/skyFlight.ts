/** Reversible spatial direction; the weather and ordinary wingbeat use live time. */
export type SkyPhase = 1 | 2 | 3 | 4 | 5;

interface FlightKey {
  progress: number;
  x: number;
  y: number;
  distance: number;
}

const desktop: readonly FlightKey[] = [
  { progress: 0, x: 0.72, y: 0.37, distance: 8.5 },
  { progress: 0.18, x: 0.67, y: 0.34, distance: 5.3 },
  { progress: 0.38, x: 0.55, y: 0.36, distance: 3.4 },
  { progress: 0.5, x: 0.64, y: 0.46, distance: 2.6 },
  { progress: 0.6, x: 0.54, y: 0.47, distance: 1.9 },
  { progress: 0.73, x: 0.55, y: 0.43, distance: 1.3 },
  { progress: 0.85, x: 0.61, y: 0.43, distance: 0.75 },
  { progress: 0.94, x: 0.7, y: 0.46, distance: 0.43 },
  { progress: 1, x: 1.17, y: 0.32, distance: 0.38 },
];

const mobileKeys: readonly FlightKey[] = [
  { progress: 0, x: 0.63, y: 0.46, distance: 8 },
  { progress: 0.18, x: 0.59, y: 0.48, distance: 5.2 },
  { progress: 0.38, x: 0.5, y: 0.51, distance: 3.5 },
  { progress: 0.5, x: 0.58, y: 0.55, distance: 2.7 },
  { progress: 0.6, x: 0.5, y: 0.54, distance: 2.1 },
  { progress: 0.73, x: 0.51, y: 0.56, distance: 1.55 },
  { progress: 0.85, x: 0.57, y: 0.54, distance: 0.95 },
  { progress: 0.94, x: 0.67, y: 0.52, distance: 0.53 },
  { progress: 1, x: 1.23, y: 0.39, distance: 0.43 },
];

export const SKY_PHASE_BOUNDARIES = [0, 0.18, 0.38, 0.6, 0.85, 1] as const;

const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const smoothSky = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

export function skyPhase(progress: number): SkyPhase {
  if (progress < 0.18) return 1;
  if (progress < 0.38) return 2;
  if (progress < 0.6) return 3;
  if (progress < 0.85) return 4;
  return 5;
}

function flightKey(progress: number, keys: readonly FlightKey[]) {
  const p = clamp(progress);
  const end = keys.findIndex((key) => key.progress >= p);
  if (end <= 0) return keys[0];
  const a = keys[end - 1];
  const b = keys[end];
  const t = smoothSky((p - a.progress) / (b.progress - a.progress));
  return {
    progress: p,
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    distance: a.distance + (b.distance - a.distance) * t,
  };
}

export interface SkyFlightSample {
  phase: SkyPhase;
  x: number;
  y: number;
  distance: number;
  scale: number;
  approach: number;
  approachScale: number;
  depth: number;
  zIndex: number;
  pointerX: number;
  pointerY: number;
  idleFactor: number;
  saturation: number;
  contrast: number;
  brightness: number;
  blur: number;
  roll: number;
  pitch: number;
  shadowOpacity: number;
  scriptedWing: { deflection: number; weight: number } | null;
  wingPass: number;
}

/** Exploration follows the visible animal and the actual wing passage, not a title beat. */
export function skyInspectionAvailability(sample: SkyFlightSample) {
  const enter = sample.scale >= 0.4;
  const fade = Math.max(0, Math.min(1, (0.06 - sample.wingPass) / 0.055));
  return { available: enter && fade > 0, opacity: enter ? fade : 0 };
}

export function sampleSkyFlight(
  progress: number,
  seconds: number,
  mobile: boolean,
): SkyFlightSample {
  const p = clamp(progress);
  const key = flightKey(p, mobile ? mobileKeys : desktop);
  const depth = clamp((8.5 - key.distance) / 8.12);
  const scale = Math.min(1.72, Math.max(0.16, 1.55 / (key.distance + 0.65)));
  const approach = smoothSky((p - 0.85) / 0.135);
  const approachScale = scale * Math.pow((mobile ? 29 : 17) / scale, approach);
  const active = smoothSky(p / 0.24);
  const windX =
    active *
    (0.012 * Math.sin(seconds * 0.19 + 0.4) +
      0.006 * Math.sin(seconds * 0.37 + 1.8));
  const windY =
    active *
    (0.013 * Math.sin(seconds * 0.3 + 0.8) + 0.005 * Math.sin(seconds * 0.53));
  const close = smoothSky((p - 0.58) / 0.29);
  const scriptedA =
    smoothSky((p - 0.69) / 0.035) * (1 - smoothSky((p - 0.79) / 0.04));
  // Once the bird grows past the near-camera size, ease into a steady glide.
  // A full wingbeat at this scale crops the membranes into disconnected shapes.
  const nearGlide = smoothSky((approachScale - 1.05) / 0.7);
  // Keep part of the autonomous cycle while the earlier directed beat peaks.
  const wingWeight = Math.max(0.62 * scriptedA, nearGlide);
  const scriptedDeflection =
    scriptedA *
    (0.55 * Math.sin(((p - 0.69) / 0.13) * Math.PI * 2)) *
    (1 - nearGlide);

  return {
    phase: skyPhase(p),
    x: key.x + windX,
    y: key.y + windY,
    distance: key.distance,
    scale,
    approach,
    approachScale,
    depth,
    // The ridge can intersect a wing at any scroll position as aspect ratio,
    // wind and pointer change. Keep the hero on its near side throughout.
    // The smaller flock still flies behind it.
    zIndex: p < 0.47 ? 35 : p < 0.66 ? 45 : p < 0.88 ? 55 : 75,
    pointerX: 17 + 114 * depth,
    pointerY: 11 + 54 * depth,
    idleFactor: 0.32 + 0.9 * depth,
    saturation: 0.57 + 0.43 * depth,
    contrast: 0.78 + 0.22 * depth,
    brightness: 0.77 + 0.23 * depth,
    blur: 0.75 * (1 - depth),
    roll:
      (mobile ? 2.8 : 4.2) * Math.sin(seconds * 0.25 + 0.5) * active +
      4.5 * close,
    pitch: 1.5 * Math.sin(seconds * 0.31) * active,
    shadowOpacity:
      0.29 * smoothSky((p - 0.58) / 0.13) * (1 - smoothSky((p - 0.87) / 0.1)),
    scriptedWing:
      wingWeight > 0.001
        ? { deflection: scriptedDeflection, weight: wingWeight }
        : null,
    wingPass: smoothSky((p - 0.87) / 0.13),
  };
}
