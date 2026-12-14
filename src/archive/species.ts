import {
  fieldNotes,
  forestNotes,
  skyNotes,
  riverNotes,
  oceanNotes,
  kingNotes,
  type NoteId,
} from "../scenes/dawn/exploration/content";

const allNotes = [
  ...fieldNotes,
  ...forestNotes,
  ...skyNotes,
  ...riverNotes,
  ...oceanNotes,
  ...kingNotes,
];

export type SpeciesGroup =
  | "Sauropod dinosaur"
  | "Ornithopod dinosaur"
  | "Theropod dinosaur"
  | "Ceratopsian dinosaur"
  | "Pterosaur"
  | "Marine reptile"
  | "Crocodilian"
  | "Turtle";
export type Period = "Late Jurassic" | "Late Cretaceous";
export type Habitat = "Land" | "Freshwater" | "Coastal sky" | "Marine";

export interface SpeciesEntry {
  id: string;
  slug: string;
  displayName: string;
  scientificName: string;
  taxonRank: "clade" | "genus" | "species";
  group: SpeciesGroup;
  period: Period;
  temporalRange?: string;
  habitat: Habitat;
  geographicDistribution?: string;
  diet?: string;
  description: string;
  extendedDescription?: string;
  length?: string;
  height?: string;
  estimatedMass?: string;
  primaryImage: string;
  /** Collection-only portrait; interactive exhibit landmarks keep their registered artwork. */
  archiveImage?: string;
  supportingImages: readonly string[];
  chapterIds: readonly number[];
  discoveryIds: readonly NoteId[];
  reconstructionNotes: string;
  /** References resolve to the sourced educational notes, avoiding a second source catalogue. */
  scientificSources: readonly { label: string; url: string }[];
  imagePosition?: string;
}

type SpeciesDraft = Omit<SpeciesEntry, "scientificSources">;

function fromNotes(entry: SpeciesDraft): SpeciesEntry {
  const scientificSources = [
    ...new Map(
      allNotes
        .filter((note) => entry.discoveryIds.includes(note.id))
        .flatMap((note) => note.sources)
        .map((source) => [source.url, source] as const),
    ).values(),
  ];
  return { ...entry, scientificSources };
}

export const speciesRegistry: readonly SpeciesEntry[] = [
  fromNotes({
    id: "sauropod",
    slug: "sauropod",
    displayName: "Sauropod",
    scientificName: "Sauropoda",
    taxonRank: "clade",
    group: "Sauropod dinosaur",
    period: "Late Jurassic",
    habitat: "Land",
    diet: "Herbivore",
    description: "Long-necked giants shaped the Jurassic landscape.",
    primaryImage: "/assets-optimized/scene-01/sauropod-hero.webp",
    supportingImages: ["/assets-optimized/scene-01/sauropod-upright.webp"],
    chapterIds: [1],
    discoveryIds: ["s01-neck", "s01-anatomy", "s01-support"],
    reconstructionNotes:
      "The two illustrated animals are not identified to genus. The separate Diplodocus scale graphic is a representative comparison, not an identification of this artwork.",
    imagePosition: "55% 55%",
  }),
  fromNotes({
    id: "dryosaurus",
    slug: "dryosaurus",
    displayName: "Dryosaurus",
    scientificName: "Dryosaurus",
    taxonRank: "genus",
    group: "Ornithopod dinosaur",
    period: "Late Jurassic",
    habitat: "Land",
    diet: "Herbivore",
    length: "Approximately 4 m",
    geographicDistribution: "Morrison Formation, western North America",
    description: "A small, agile plant eater beneath the forest canopy.",
    primaryImage: "/assets-optimized/scene-02/s02-dryosaurus-hero-960.webp",
    supportingImages: [
      "/assets-optimized/scene-02/s02-note-02-dryosaurus-diet-960.webp",
    ],
    chapterIds: [2],
    discoveryIds: ["forest-dryosaurus-speed", "forest-dryosaurus-diet"],
    reconstructionNotes: "Colour and precise running speed are unknown.",
  }),
  fromNotes({
    id: "ornitholestes",
    slug: "ornitholestes",
    displayName: "Ornitholestes",
    scientificName: "Ornitholestes",
    taxonRank: "genus",
    group: "Theropod dinosaur",
    period: "Late Jurassic",
    habitat: "Land",
    diet: "Carnivore",
    length: "Approximately 2 m",
    description: "A smaller predator among the Jurassic giants.",
    primaryImage: "/assets-optimized/scene-02/s02-ornitholestes-960.webp",
    supportingImages: [
      "/assets-optimized/scene-02/s02-note-03-ornitholestes-960.webp",
    ],
    chapterIds: [2],
    discoveryIds: ["forest-ornitholestes"],
    reconstructionNotes:
      "Feathering, colour and hunting behaviour are uncertain.",
  }),
  fromNotes({
    id: "glyptops",
    slug: "glyptops",
    displayName: "Glyptops",
    scientificName: "Glyptops",
    taxonRank: "genus",
    group: "Turtle",
    period: "Late Jurassic",
    habitat: "Freshwater",
    geographicDistribution: "Morrison Formation, western North America",
    description: "A freshwater turtle known from fossil shells.",
    primaryImage: "/assets-optimized/scene-02/s02-glyptops-turtle-960.webp",
    supportingImages: [
      "/assets-optimized/scene-02/s02-note-04-glyptops-960.webp",
    ],
    chapterIds: [2],
    discoveryIds: ["forest-glyptops"],
    reconstructionNotes:
      "The illustrated skin and colour are artistic interpretations.",
  }),
  fromNotes({
    id: "pterosaur",
    slug: "pterosaur",
    displayName: "Pterosaur",
    scientificName: "Pterosauria",
    taxonRank: "clade",
    group: "Pterosaur",
    period: "Late Cretaceous",
    habitat: "Coastal sky",
    description: "A winged reptile crossing an ancient coastal sky.",
    primaryImage: "/assets-optimized/scene-03/s03-pterosaur-master.png",
    supportingImages: [
      "/assets-optimized/scene-03/s03-pterosaur-wing-close.png",
    ],
    chapterIds: [3],
    discoveryIds: [
      "s03-cranial-crest",
      "s03-wing-anatomy",
      "s03-flight",
      "s03-diet",
      "s03-wingspan",
    ],
    reconstructionNotes:
      "The artwork resembles Pteranodon but is not securely identified. The cited 6.7 m wingspan belongs to a museum composite, not this animal.",
  }),
  fromNotes({
    id: "triceratops",
    slug: "triceratops",
    displayName: "Triceratops",
    scientificName: "Triceratops",
    taxonRank: "genus",
    group: "Ceratopsian dinosaur",
    period: "Late Cretaceous",
    habitat: "Land",
    diet: "Herbivore",
    length: "Approximately 9 m",
    description: "A three-horned herbivore at the river's edge.",
    primaryImage: "/assets-optimized/scene-04/s04-triceratops-near-wet.webp",
    archiveImage: "/assets-optimized/archive/archive-triceratops-wide.webp",
    supportingImages: [
      "/assets-optimized/scene-04/s04-triceratops-far-wet.webp",
    ],
    chapterIds: [4],
    discoveryIds: [
      "s04-horns",
      "s04-frill",
      "s04-beak",
      "s04-triceratops-scale",
    ],
    reconstructionNotes:
      "The drinking pose and colour are artistic; the length is a representative estimate.",
  }),
  fromNotes({
    id: "ancient-crocodilian",
    slug: "ancient-crocodilian",
    displayName: "Ancient crocodilian",
    scientificName: "Crocodyliformes",
    taxonRank: "clade",
    group: "Crocodilian",
    period: "Late Cretaceous",
    habitat: "Freshwater",
    diet: "Carnivore",
    description: "Armored eyes rise above a prehistoric river.",
    primaryImage:
      "/assets-optimized/scene-04/s04-crocodilian-surface-cutout.webp",
    archiveImage: "/assets-optimized/archive/archive-crocodilian-wide.webp",
    supportingImages: [
      "/assets-optimized/scene-04/s04-crocodilian-jaws-cutout.webp",
    ],
    chapterIds: [4],
    discoveryIds: [
      "s04-eyes",
      "s04-skull-jaws",
      "s04-teeth",
      "s04-armor",
      "s04-crocodilian-scale",
    ],
    reconstructionNotes:
      "The artwork is not securely identified as Deinosuchus or any other named species. The ten-metre reference in Compare Scale is not its measurement.",
  }),
  fromNotes({
    id: "mosasaur",
    slug: "mosasaur",
    displayName: "Mosasaur",
    scientificName: "Mosasauridae",
    taxonRank: "clade",
    group: "Marine reptile",
    period: "Late Cretaceous",
    habitat: "Marine",
    diet: "Carnivore",
    description: "A large marine reptile moves through the ancient ocean.",
    primaryImage: "/assets-optimized/scene-05/s05-mosasaur-master.webp",
    supportingImages: [
      "/assets-optimized/scene-05/s05-note-jaws.png",
      "/assets-optimized/scene-05/s05-note-tail.png",
    ],
    chapterIds: [5],
    discoveryIds: [
      "s05-jaws",
      "s05-teeth",
      "s05-flippers",
      "s05-tail",
      "s05-breathing",
      "s05-scale",
    ],
    reconstructionNotes:
      "The artwork is not identified as Mosasaurus hoffmanni. The 12-metre comparison is representative, not a measurement of this animal.",
  }),
  fromNotes({
    id: "tyrannosaurus-rex",
    slug: "tyrannosaurus-rex",
    displayName: "Tyrannosaurus rex",
    scientificName: "Tyrannosaurus rex",
    taxonRank: "species",
    group: "Theropod dinosaur",
    period: "Late Cretaceous",
    temporalRange: "Approximately 68–66 million years ago",
    habitat: "Land",
    geographicDistribution: "Western North America",
    diet: "Carnivore",
    length: "Approximately 12 m",
    description: "A formidable predator closes the expedition.",
    primaryImage: "/assets-optimized/scene-06/s06-trex-master.webp",
    supportingImages: ["/assets-optimized/scene-06/s06-trex-closeup.webp"],
    chapterIds: [6],
    discoveryIds: [
      "s06-skull",
      "s06-teeth",
      "s06-vision",
      "s06-forelimbs",
      "s06-hindlimbs",
      "s06-tail",
      "s06-skin",
    ],
    reconstructionNotes:
      "The volcanic setting, behaviour and colour are artistic. Length is a representative estimate.",
  }),
];

export const speciesBySlug = new Map(
  speciesRegistry.map((entry) => [entry.slug, entry]),
);
