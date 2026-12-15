import type { NoteId } from "./content";

const originals = "/scene-01/exploration";
const optimized = "/assets-optimized/scene-01/exploration";

export const noteArtwork: Record<
  NoteId,
  {
    original: string;
    full: string;
    medium: string;
    thumbnail: string;
    alt: string;
  }
> = {
  "s01-neck": artwork(
    "note-01-neck",
    "Illustration of a sauropod head and neck in a Jurassic valley",
  ),
  "s01-anatomy": artwork(
    "note-02-vertebra",
    "Artistic illustration of a sauropod vertebra",
  ),
  "s01-support": artwork(
    "note-03-feet",
    "Illustration of sauropod legs and feet resting on the ground",
  ),
  "s01-habitat": artwork(
    "note-04-habitat",
    "Illustration of a Jurassic river and forest",
  ),
  "forest-dryosaurus-speed": forestArtwork(
    "s02-note-01-dryosaurus-speed",
    "Artistic reconstruction of Dryosaurus in a Jurassic forest",
  ),
  "forest-dryosaurus-diet": forestArtwork(
    "s02-note-02-dryosaurus-diet",
    "Artistic reconstruction of Dryosaurus feeding",
  ),
  "forest-ornitholestes": forestArtwork(
    "s02-note-03-ornitholestes",
    "Artistic reconstruction of Ornitholestes",
  ),
  "forest-glyptops": forestArtwork(
    "s02-note-04-glyptops",
    "Artistic reconstruction of Glyptops by a stream",
  ),
  "forest-jurassic-flora": forestArtwork(
    "s02-note-05-jurassic-flora",
    "Artistic reconstruction of Late Jurassic plants",
  ),
  "s03-cranial-crest": skyArtwork(
    "Artistic pterosaur reconstruction showing the cranial crest",
  ),
  "s03-wing-anatomy": skyArtwork(
    "Artistic pterosaur reconstruction showing membranous wings",
  ),
  "s03-flight": skyArtwork("Artistic reconstruction of a pterosaur in flight"),
  "s03-diet": skyArtwork("Artistic pterosaur reconstruction showing the beak"),
  "s03-wingspan": skyArtwork(
    "Artistic pterosaur reconstruction showing the wings",
  ),
  "s04-horns": riverArtwork(
    "triceratops-near-wet",
    "Artistic Triceratops showing brow horns",
  ),
  "s04-frill": riverArtwork(
    "triceratops-near-wet",
    "Artistic Triceratops showing the skull frill",
  ),
  "s04-beak": riverArtwork(
    "triceratops-near-wet",
    "Artistic Triceratops showing the beak",
  ),
  "s04-triceratops-scale": riverArtwork(
    "triceratops-near-wet",
    "Artistic Triceratops at the river",
  ),
  "s04-eyes": archiveCrocArtwork("Close view of the crocodilian eye"),
  "s04-skull-jaws": archiveCrocArtwork(
    "Close view of the crocodilian skull and jaws",
  ),
  "s04-teeth": archiveCrocArtwork("Close view of crocodilian teeth"),
  "s04-armor": archiveCrocArtwork("Close view of crocodilian armored skin"),
  "s04-crocodilian-scale": archiveCrocArtwork(
    "Full artistic reconstruction of a crocodilian",
  ),
  "s04-ecosystem": riverArtwork(
    "split-underwater-clean",
    "Artistic freshwater riverbed and fish",
  ),
  "s04-water-air": riverArtwork(
    "split-level-clean-prototype",
    "Artistic view across a river surface into fresh water",
  ),
  "s04-ancient-fish": depthArtwork(
    "fish2.webp",
    "Artistic fish swimming over a freshwater riverbed",
  ),
  "s04-sunlight": depthArtwork(
    "clean-water-base.png",
    "Sunbeams entering an artistic underwater river scene",
  ),
  "s04-riverbed": depthArtwork(
    "front-pebbles.png",
    "Stones on an artistic freshwater riverbed",
  ),
  "s05-jaws": oceanCropArtwork(
    "jaws",
    "Close view of an artistic mosasaur skull and jaws",
  ),
  "s05-teeth": oceanCropArtwork(
    "teeth",
    "Close view of the illustrated mosasaur mouth and teeth",
  ),
  "s05-flippers": oceanCropArtwork(
    "flippers",
    "Close view of the illustrated mosasaur flippers and their body attachments",
  ),
  "s05-tail": oceanCropArtwork(
    "tail",
    "Close view of the illustrated mosasaur tail and tail fin",
  ),
  "s05-breathing": oceanCropArtwork(
    "breathing",
    "Close view of the illustrated mosasaur head and upper body",
  ),
  "s05-scale": oceanArtwork("mosasaur-master", "Artistic full-body mosasaur"),
  "s05-ocean": oceanArtwork(
    "ocean-base",
    "Artistic ancient marine environment",
  ),
  "s06-skull": kingArtwork(
    "skull",
    "Close view of the illustrated Tyrannosaurus skull",
  ),
  "s06-teeth": kingArtwork(
    "teeth",
    "Detail of the illustrated Tyrannosaurus teeth",
  ),
  "s06-vision": kingArtwork(
    "vision",
    "Detail of the illustrated Tyrannosaurus eye",
  ),
  "s06-forelimbs": kingArtwork(
    "forelimbs",
    "Detail of the illustrated Tyrannosaurus forelimbs",
  ),
  "s06-hindlimbs": kingArtwork(
    "hindlimbs",
    "Detail of the illustrated Tyrannosaurus hindlimbs and feet",
  ),
  "s06-tail": kingArtwork(
    "tail",
    "Detail of the illustrated Tyrannosaurus tail",
  ),
  "s06-skin": kingArtwork(
    "skin",
    "Detail of the illustrated Tyrannosaurus skin",
  ),
  "s06-world": kingArtwork("world", "Artistic volcanic Cretaceous landscape"),
};

function kingArtwork(name: string, alt: string) {
  const src = `/assets-optimized/scene-06/notes/${name}.webp`;
  return { alt, original: src, full: src, medium: src, thumbnail: src };
}

function oceanCropArtwork(name: string, alt: string) {
  const src = `/assets-optimized/scene-05/s05-note-${name}.png`;
  return { alt, original: src, full: src, medium: src, thumbnail: src };
}

function oceanArtwork(name: string, alt: string) {
  const src = `/assets-optimized/scene-05/s05-${name}.webp`;
  return { alt, original: src, full: src, medium: src, thumbnail: src };
}

function riverArtwork(name: string, alt: string) {
  const src = `/assets-optimized/scene-04/s04-${name}.webp`;
  return { alt, original: src, full: src, medium: src, thumbnail: src };
}

function archiveCrocArtwork(alt: string) {
  const src = "/assets-optimized/archive/archive-crocodilian-wide.webp";
  return { alt, original: src, full: src, medium: src, thumbnail: src };
}

function depthArtwork(name: string, alt: string) {
  const src = `/assets-optimized/scene-04/underwater-depth/${name}`;
  return { alt, original: src, full: src, medium: src, thumbnail: src };
}

function skyArtwork(alt: string) {
  const src = "/assets-optimized/scene-03/s03-pterosaur-master.png";
  return { alt, original: src, full: src, medium: src, thumbnail: src };
}

function artwork(name: string, alt: string) {
  return {
    alt,
    original: `${originals}/${name}.png`,
    full: `${optimized}/${name}.webp`,
    medium: `${optimized}/${name}-960.webp`,
    thumbnail: `${optimized}/${name}-thumb.webp`,
  };
}

function forestArtwork(name: string, alt: string) {
  return {
    alt,
    original: `/scene-02/${name}.png`,
    full: `/assets-optimized/scene-02/${name}.webp`,
    medium: `/assets-optimized/scene-02/${name}-960.webp`,
    thumbnail: `/assets-optimized/scene-02/${name}-thumb.webp`,
  };
}

export const comparisonArtwork = {
  diplodocus: {
    src: `${optimized}/compare-diplodocus.webp`,
    original: `${originals}/compare-diplodocus.png`,
    visibleWidth: 2130,
    visibleHeight: 386,
    metres: 26,
  },
  human: {
    src: `${optimized}/compare-human.webp`,
    original: `${originals}/compare-human.png`,
    visibleWidth: 123,
    visibleHeight: 708,
    metres: 1.75,
  },
  bus: {
    src: `${optimized}/compare-bus.webp`,
    original: `${originals}/compare-bus.png`,
    visibleWidth: 2120,
    visibleHeight: 608,
    metres: 12,
  },
} as const;

// The source PNG canvases are all 2172 × 724. These visible bounds were
// measured from pixels with alpha > 8 and cropped into the WebP derivatives.
// Faint outlying alpha pixels do not affect the shared metric scale.
export function comparisonGeometry() {
  const { diplodocus, human, bus } = comparisonArtwork;
  return {
    dinosaur: {
      width: diplodocus.metres,
      height:
        (diplodocus.metres * diplodocus.visibleHeight) /
        diplodocus.visibleWidth,
    },
    human: {
      width: (human.metres * human.visibleWidth) / human.visibleHeight,
      height: human.metres,
    },
    bus: {
      width: bus.metres,
      height: (bus.metres * bus.visibleHeight) / bus.visibleWidth,
    },
  };
}
