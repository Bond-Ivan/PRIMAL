export const RIVER_ASSET_ROOT = "/assets-optimized/scene-04";

// Separate registered mountain cutouts move at different depths.
// Negative pointer values counter the world camera.
export const riverLayers = [
  { id: "world", pointerX: 11, pointerY: 7, scrollX: 0, scrollY: 0, idle: 0 },
  {
    id: "mountainFar",
    pointerX: -9,
    pointerY: -6,
    scrollX: 0,
    scrollY: 2,
    idle: 0,
  },
  {
    id: "mountainMid",
    pointerX: -7,
    pointerY: -5,
    scrollX: 1,
    scrollY: 5,
    idle: 0,
  },
  {
    id: "mountainNear",
    pointerX: -5,
    pointerY: -4,
    scrollX: 2,
    scrollY: 8,
    idle: 0,
  },
  {
    // Move independently across the bank; downward-only scroll keeps the bottom covered.
    id: "foregroundRocks",
    pointerX: 7,
    pointerY: 0,
    scrollX: -10,
    scrollY: 5,
    idle: 0,
  },
  {
    id: "canopy",
    pointerX: 16,
    pointerY: 9,
    scrollX: -3,
    scrollY: -2,
    idle: 1.1,
  },
] as const;

export type RiverMotionLayerId = (typeof riverLayers)[number]["id"];
export type RiverArtLayerId = "base" | "far" | "near" | "canopy";

export const riverPlanes = [
  ['[data-river-layer="base"] img'],
  ["[data-clouds] img"],
  [
    '[data-river-motion="mountainFar"] img, [data-croc-motion="mountainFar"] img',
    "darken",
  ],
  [
    '[data-river-motion="mountainMid"] img, [data-croc-motion="mountainMid"] img',
    "darken",
  ],
  [
    '[data-river-motion="mountainNear"] img, [data-croc-motion="mountainNear"] img',
    "darken",
  ],
] as const;
