import type { NoteId } from "../scenes/dawn/exploration/content";
import type { SpeciesEntry } from "./species";

export interface ExhibitArt {
  accent: string;
  glow: string;
  shadow: string;
  composition: string;
  environmentImage: string;
  environmentLabel: string;
  heroLine: string;
  anatomyWidth: number;
  anatomyHeight: number;
  anatomyNoteIds: readonly NoteId[];
  anatomyAnchors?: Partial<Record<NoteId, { x: number; y: number }>>;
  habitatNoteId?: NoteId;
  galleryCaptions: readonly string[];
}

/** Art direction is separate from the scientific record in Species Registry. */
export const exhibitArt: Record<SpeciesEntry["id"], ExhibitArt> = {
  sauropod: {
    accent: "#d6b782",
    glow: "#7d7758",
    shadow: "#111b16",
    composition: "monument",
    environmentImage: "/assets-optimized/scene-01/s01-dawn-titans-base.webp",
    environmentLabel: "A Jurassic river valley",
    heroLine: "The land belonged to giants.",
    anatomyWidth: 1774,
    anatomyHeight: 887,
    anatomyNoteIds: ["s01-neck", "s01-anatomy", "s01-support"],
    habitatNoteId: "s01-habitat",
    galleryCaptions: ["Another view of the Jurassic giant"],
  },
  dryosaurus: {
    accent: "#c7ba87",
    glow: "#526f4d",
    shadow: "#0e1b15",
    composition: "forest",
    environmentImage:
      "/assets-optimized/scene-02/s02-forest-clearing-base.webp",
    environmentLabel: "Beneath the Jurassic canopy",
    heroLine: "A smaller life in a giant world.",
    anatomyWidth: 960,
    anatomyHeight: 720,
    anatomyNoteIds: ["forest-dryosaurus-speed", "forest-dryosaurus-diet"],
    anatomyAnchors: { "forest-dryosaurus-diet": { x: 0.08, y: 0.19 } },
    habitatNoteId: "forest-jurassic-flora",
    galleryCaptions: ["A feeding reconstruction"],
  },
  ornitholestes: {
    accent: "#d9a77a",
    glow: "#6d5843",
    shadow: "#151a15",
    composition: "stalker",
    environmentImage:
      "/assets-optimized/scene-02/s02-forest-entrance-base.webp",
    environmentLabel: "The forest floor",
    heroLine: "Not every predator was immense.",
    anatomyWidth: 960,
    anatomyHeight: 640,
    anatomyNoteIds: ["forest-ornitholestes"],
    habitatNoteId: "forest-jurassic-flora",
    galleryCaptions: ["The animal in its forest setting"],
  },
  glyptops: {
    accent: "#d2b58b",
    glow: "#447769",
    shadow: "#11241e",
    composition: "stream",
    environmentImage: "/assets-optimized/scene-02/s02-forest-stream-base.webp",
    environmentLabel: "A Jurassic stream margin",
    heroLine: "A shell in the age of dinosaurs.",
    anatomyWidth: 960,
    anatomyHeight: 418,
    anatomyNoteIds: ["forest-glyptops"],
    habitatNoteId: "forest-jurassic-flora",
    galleryCaptions: ["An illustrated stream encounter"],
  },
  pterosaur: {
    accent: "#d1c2a7",
    glow: "#73929c",
    shadow: "#172c34",
    composition: "flight",
    environmentImage: "/assets-optimized/scene-03/s03-sky-base.webp",
    environmentLabel: "Above a Cretaceous coast",
    heroLine: "The sky had its own rulers.",
    anatomyWidth: 2172,
    anatomyHeight: 724,
    anatomyNoteIds: [
      "s03-cranial-crest",
      "s03-wing-anatomy",
      "s03-flight",
      "s03-diet",
    ],
    habitatNoteId: "s03-diet",
    galleryCaptions: ["A close view of the wing construction"],
  },
  triceratops: {
    accent: "#e1b47d",
    glow: "#767a58",
    shadow: "#18221a",
    composition: "river",
    environmentImage:
      "/assets-optimized/scene-04/s04-river-cloudless-plate.png",
    environmentLabel: "At the water's edge",
    heroLine: "Three horns beside the river.",
    anatomyWidth: 1672,
    anatomyHeight: 941,
    anatomyNoteIds: ["s04-horns", "s04-frill", "s04-beak"],
    habitatNoteId: "s04-ecosystem",
    galleryCaptions: ["A second river perspective"],
  },
  "ancient-crocodilian": {
    accent: "#c4ae7b",
    glow: "#4d6b58",
    shadow: "#0d1d1a",
    composition: "ambush",
    environmentImage:
      "/assets-optimized/scene-04/s04-crocodilian-background-proxy.webp",
    environmentLabel: "The ancient river surface",
    heroLine: "The river concealed another hunter.",
    anatomyWidth: 1672,
    anatomyHeight: 941,
    anatomyNoteIds: ["s04-eyes", "s04-armor"],
    habitatNoteId: "s04-ecosystem",
    galleryCaptions: ["An open-jaws artistic study"],
  },
  mosasaur: {
    accent: "#a8d5ce",
    glow: "#397d83",
    shadow: "#092630",
    composition: "ocean",
    environmentImage: "/assets-optimized/scene-05/s05-ocean-base.webp",
    environmentLabel: "A Late Cretaceous sea",
    heroLine: "A shadow beneath the surface.",
    anatomyWidth: 2172,
    anatomyHeight: 724,
    anatomyNoteIds: ["s05-jaws", "s05-teeth", "s05-flippers", "s05-tail"],
    habitatNoteId: "s05-ocean",
    galleryCaptions: ["Jaws and teeth", "The tail and its fin"],
  },
  "tyrannosaurus-rex": {
    accent: "#e1ae7b",
    glow: "#9b5941",
    shadow: "#281c1a",
    composition: "volcanic",
    environmentImage: "/assets-optimized/scene-06/s06-volcanic-base.webp",
    environmentLabel: "A reconstructed Cretaceous scene",
    heroLine: "The last king of the expedition.",
    anatomyWidth: 2106,
    anatomyHeight: 1014,
    anatomyNoteIds: [
      "s06-skull",
      "s06-teeth",
      "s06-vision",
      "s06-forelimbs",
      "s06-hindlimbs",
      "s06-tail",
      "s06-skin",
    ],
    habitatNoteId: "s06-world",
    galleryCaptions: ["A close view of the predator"],
  },
};
