// Stage 11.4.1 V2. All amplitudes are reference pixels on the 1672 × 941 artboard.
// Terrain, water masks, animals and contact details share world-camera separately.
export const dawnDepth = {
  sky: {
    asset: "s01-sunrise-sky",
    pointerX: 1,
    pointerY: 0.5,
    scrollDepth: 0.02,
  },
  distant: {
    asset: "s01-distant-mountains",
    pointerX: 4,
    pointerY: 1.5,
    scrollDepth: 0.08,
  },
  right: {
    asset: "s01-right-mountain-massif",
    pointerX: 9,
    pointerY: 3,
    scrollDepth: 0.19,
  },
  side: {
    asset: "s01-side-rock-vegetation",
    pointerX: 62,
    pointerY: 12,
    scrollDepth: 1.29,
  },
  fern: {
    asset: "s01-extreme-foreground-fern",
    pointerX: 152,
    pointerY: 33,
    scrollDepth: 2.75,
  },
  branch: {
    asset: "s01-overhanging-branch",
    pointerX: 152,
    pointerY: 32,
    scrollDepth: 2.75,
  },
} as const;

export const dawnDepthNames = [
  "sky",
  "distant",
  "right",
  "side",
  "fern",
  "branch",
] as const;
export type DawnDepthName = (typeof dawnDepthNames)[number];
