import { sceneArt } from "../mobileArt";
export type ForestPhase = {
  id: string;
  title: string;
  description: string;
  from: number;
  to: number;
  panorama: string;
  foreground: readonly string[];
};

export const forestPhases: readonly ForestPhase[] = [
  {
    id: "footprints",
    title: "Traces of Life",
    description:
      "The forest floor preserves clues to the creatures that passed through it.",
    from: 0,
    to: 0.31,
    panorama: "s02-forest-footprints-base",
    foreground: [],
  },
  {
    id: "clearing",
    title: "Beyond the Leaves",
    description:
      "Not every dinosaur was a giant. Smaller creatures navigated a world dominated by towering forests and enormous animals.",
    from: 0.31,
    to: 0.69,
    panorama: "s02-forest-clearing-base",
    foreground: [],
  },
  {
    id: "stream",
    title: "The Hidden Ecosystem",
    description:
      "Life flourished beyond the dinosaurs, from freshwater reptiles to insects and ancient plants.",
    from: 0.69,
    to: 1,
    panorama: "s02-forest-stream-base",
    foreground: [],
  },
];

export const forestBoundaries = forestPhases
  .slice(1)
  .map((phase) => phase.from);
export const forestPhaseAt = (progress: number) =>
  1 + forestBoundaries.filter((boundary) => progress >= boundary).length;
export const forestAsset = (name: string) =>
  sceneArt(`/assets-optimized/scene-02/${name}.webp`);
export const forestOriginal = (name: string) => `/scene-02/${name}.png`;

export const forestAudioCues = [
  "forest-ambience",
  "foliage-wind",
  "water-drops",
  "flowing-stream",
  "insect-wings",
  "distant-animal-ambience",
  "canopy-transition",
] as const;
