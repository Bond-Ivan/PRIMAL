export const RIG_WIDTH = 2172;
export const RIG_HEIGHT = 1764;
export const GLIDE_HEIGHT = 724;
export const GLIDE_OFFSET_Y = 520;

export const rigAsset = (name: string) =>
  `/assets-optimized/scene-03/s03-${name}.png`;

export type WingSide = "left" | "right";

export interface Landmark {
  x: number;
  y: number;
}

export interface WingMapping {
  side: WingSide;
  shoulder: Landmark;
  elbow: Landmark;
  wrist: Landmark;
  tip: Landmark;
  sourceX: [number, number];
  up: { elbow: Landmark; wrist: Landmark; tip: Landmark };
  down: { elbow: Landmark; wrist: Landmark; tip: Landmark };
}

// All points use the 2172 × 1764 extended canvas, including the 520px
// registration of the original GLIDE and body textures.
export const wings: Record<WingSide, WingMapping> = {
  left: {
    side: "left",
    shoulder: { x: 1051, y: 898 },
    elbow: { x: 843, y: 813 },
    wrist: { x: 641, y: 604 },
    tip: { x: 14, y: 744 },
    sourceX: [0, 1051],
    up: {
      elbow: { x: 854, y: 724 },
      wrist: { x: 710, y: 397 },
      tip: { x: 174, y: 304 },
    },
    down: {
      elbow: { x: 840, y: 870 },
      wrist: { x: 668, y: 797 },
      tip: { x: 70, y: 1167 },
    },
  },
  right: {
    side: "right",
    shoulder: { x: 1051, y: 908 },
    elbow: { x: 1375, y: 830 },
    wrist: { x: 1687, y: 752 },
    tip: { x: 2160, y: 1060 },
    sourceX: [1051, 2172],
    up: {
      elbow: { x: 1392, y: 792 },
      wrist: { x: 1660, y: 634 },
      tip: { x: 2002, y: 513 },
    },
    down: {
      elbow: { x: 1367, y: 866 },
      wrist: { x: 1670, y: 1051 },
      tip: { x: 2085, y: 1450 },
    },
  },
};

export const BODY_POINTS = {
  crest: { x: 1185, y: 555 },
  beak: { x: 1534, y: 780 },
  torso: { x: 1090, y: 920 },
};
