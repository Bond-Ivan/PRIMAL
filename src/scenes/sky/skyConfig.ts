import { sceneArt } from "../mobileArt";
export interface SkyLayerConfig {
  id: string;
  src: string;
  depth: number;
  zIndex: number;
  maxTravelX: number;
  maxTravelY: number;
}

const asset = (name: string) => `/assets-optimized/scene-03/s03-${name}.webp`;

// The future camera wrapper can move without changing the static image crop.
export const skyLayers: readonly SkyLayerConfig[] = [
  {
    id: "sky",
    src: asset("sky-base"),
    depth: 0,
    zIndex: 0,
    maxTravelX: 8,
    maxTravelY: 5,
  },
  {
    id: "farClouds",
    src: asset("clouds-far"),
    depth: 0.1,
    zIndex: 10,
    maxTravelX: 10,
    maxTravelY: 7,
  },
  {
    id: "mountains",
    src: asset("mountains-far"),
    depth: 0.22,
    zIndex: 20,
    maxTravelX: 12,
    maxTravelY: 8,
  },
  {
    id: "cliffs",
    src: asset("cliffs-midground"),
    depth: 0.48,
    zIndex: 30,
    maxTravelX: 45,
    maxTravelY: 20,
  },
  {
    id: "midClouds",
    src: asset("clouds-mid"),
    depth: 0.57,
    zIndex: 40,
    maxTravelX: 30,
    maxTravelY: 16,
  },
  {
    id: "nearClouds",
    src: asset("clouds-near"),
    depth: 0.7,
    zIndex: 50,
    maxTravelX: 65,
    maxTravelY: 28,
  },
  {
    id: "leftRock",
    src: asset("rock-left"),
    depth: 0.9,
    zIndex: 60,
    maxTravelX: 110,
    maxTravelY: 35,
  },
  {
    id: "rightRock",
    src: asset("rock-right"),
    depth: 1,
    zIndex: 70,
    maxTravelX: 110,
    maxTravelY: 35,
  },
] as const;

export const closeWing = sceneArt(
  "/assets-optimized/scene-03/s03-pterosaur-wing-close.png",
);
