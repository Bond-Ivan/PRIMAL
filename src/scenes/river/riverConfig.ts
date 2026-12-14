export const RIVER_ASSET_ROOT = "/assets-optimized/scene-04";

// Connected banks, rocks and the wet animals stay on the registered world plate.
// Only the free upper leaves have an additional, very small depth response.
export const riverLayers = [
  { id: "world", pointerX: 11, pointerY: 7, scrollX: 0, scrollY: 0, idle: 1 },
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
