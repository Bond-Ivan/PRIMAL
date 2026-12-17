import sourceManifest from "./scene-manifest.json";
import { skyLayers } from "../scenes/sky/skyConfig";
import type {
  LayerPlane,
  SceneConfig,
  SceneId,
  SceneLayerConfig,
} from "../types/scene";

interface SourceLayer {
  id: string;
  path: string;
  zIndex: number;
  mouseAmplitudePx: number;
  scroll: string;
  role: string;
  position?: SceneLayerConfig["position"];
  motion?: Partial<SceneLayerConfig["motion"]>;
}

interface SourceScene {
  id: number;
  en: string;
  era: string;
  durationVh: number;
  intro: string;
  wow: string;
  transition: string;
  audio: string;
  layers: SourceLayer[];
}

const chapterDefinitions = [
  {
    sourceId: 1,
    slug: "dawn-of-titans",
    title: "Dawn of Titans",
    era: "Jurassic / sauropod reconstruction",
    description:
      "A drop rests on a leaf. The view moves through wet foliage and opens onto a valley of long-necked giants.",
  },
  {
    sourceId: 2,
    slug: "the-ancient-forest",
    title: "The Ancient Forest",
    era: "Jurassic / ancient forest",
    description:
      "The view descends toward the forest floor, where small dinosaurs appear beyond rain-soaked branches.",
  },
  {
    sourceId: 3,
    slug: "masters-of-the-sky",
    title: "Masters of the Sky",
    era: "Cretaceous / open sky",
    description:
      "Beyond the ancient forests, another kingdom stretched across the skies.",
  },
  {
    sourceId: 4,
    slug: "river-of-armor",
    title: "River of Armor",
    era: "Cretaceous / separate river episodes",
    description:
      "At water level, an armored herbivore passes the bank before a separate crocodilian encounter.",
  },
  {
    sourceId: 7,
    slug: "into-the-depths",
    title: "Into the Depths",
    era: "Cretaceous sea / mosasaurs",
    description:
      "An ancient sea waits below the surface. A great marine reptile will emerge from its depths.",
  },
  {
    sourceId: 8,
    slug: "the-king-of-the-cretaceous",
    title: "The King of the Cretaceous",
    era: "Late Cretaceous / Tyrannosaurus rex",
    description:
      "Volcanic light and ash will frame a final encounter with Tyrannosaurus rex.",
  },
] as const;

export const chapterCount = chapterDefinitions.length;
export const supersededSceneSlugs = [
  "the-plated-world",
  "the-hunt",
  "the-final-encounter",
] as const;

function planeFor(layer: SourceLayer): LayerPlane {
  if (layer.zIndex === 0) return "background";
  if (layer.path.includes("/backgrounds/")) return "background";
  if (layer.path.includes("/atmosphere/")) return "atmosphere";
  if (layer.path.includes("/creatures/")) return "creature";
  if (layer.zIndex >= 40) return "foreground";
  if (layer.zIndex <= 15) return "far";
  return "middle";
}

function normalizeLayer(layer: SourceLayer, sceneId: number): SceneLayerConfig {
  const plane = planeFor(layer);
  const depth = Math.max(0, Math.min(1, layer.zIndex / 60));
  const scene01 = layer.path.startsWith("scene-01/");
  return {
    id: layer.id,
    src: scene01
      ? `${import.meta.env.BASE_URL}${layer.path}`
      : `/source-library/${layer.path}`,
    webSrc:
      sceneId === 1
        ? `/assets-optimized/scene-01/${layer.path.split("/").at(-1)?.replace(".png", "")}.webp`
        : undefined,
    plane,
    order: layer.zIndex,
    position: layer.position ?? {
      xPercent: 50,
      yPercent: 50,
      anchor: plane === "foreground" ? "bottom" : "center",
    },
    motion: {
      pointerX: layer.mouseAmplitudePx,
      pointerY: Math.round(layer.mouseAmplitudePx * 0.65),
      scrollX: layer.motion?.scrollX ?? 0,
      scrollY: layer.motion?.scrollY ?? 0,
      scaleFrom: layer.motion?.scaleFrom ?? 1,
      scaleTo: layer.motion?.scaleTo ?? 1,
      cameraZ: layer.motion?.cameraZ ?? depth,
      smoothing: layer.motion?.smoothing ?? 0.12,
    },
    originalScrollCue: layer.scroll,
    role: layer.role,
  };
}

const rawScenes = sourceManifest.scenes as SourceScene[];

export const scenes: SceneConfig[] = chapterDefinitions.map(
  (chapter, index) => {
    const source = rawScenes.find((scene) => scene.id === chapter.sourceId);
    if (!source) throw new Error(`Missing source scene ${chapter.sourceId}`);
    const id = (index + 1) as SceneId;
    return {
      id,
      slug: chapter.slug,
      title: chapter.title,
      era: chapter.era,
      description: chapter.description,
      narrativeBeat: source.wow,
      durationVh: source.durationVh,
      layers:
        id === 2
          ? [
              {
                ...normalizeLayer(source.layers[0], id),
                id: "forest-entrance-base",
                src: "/scene-02/s02-forest-entrance-base.png",
                webSrc:
                  "/assets-optimized/scene-02/s02-forest-entrance-base.webp",
              },
            ]
          : id === 3
            ? skyLayers.map((layer): SceneLayerConfig => ({
                id: layer.id,
                src: layer.src,
                plane:
                  layer.id === "sky"
                    ? "background"
                    : layer.id === "leftRock" || layer.id === "rightRock"
                      ? "foreground"
                      : layer.id === "mountains"
                        ? "far"
                        : layer.id === "cliffs"
                          ? "middle"
                          : "atmosphere",
                order: layer.zIndex,
                position: { xPercent: 50, yPercent: 50, anchor: "center" },
                motion: {
                  pointerX: 0,
                  pointerY: 0,
                  scrollX: 0,
                  scrollY: 0,
                  scaleFrom: 1,
                  scaleTo: 1,
                  cameraZ: layer.depth,
                  smoothing: 0.12,
                },
                originalScrollCue: "Stage 4.1 static composition",
                role: layer.id,
              }))
            : source.layers.map((layer) => normalizeLayer(layer, id)),
      transition: {
        kind: "editorial-placeholder",
        nextSceneId:
          index < chapterCount - 1 ? ((index + 2) as SceneId) : undefined,
        cue: source.transition,
      },
      audio: { ambience: [], oneShots: [], editorialCue: source.audio },
    };
  },
);

export function getScene(id: SceneId): SceneConfig {
  const scene = scenes.find((entry) => entry.id === id);
  if (!scene) throw new Error(`Unknown scene ${id}`);
  return scene;
}

export function getSceneBackground(scene: SceneConfig): string {
  const background = scene.layers.find((layer) => layer.plane === "background");
  if (!background) throw new Error(`Scene ${scene.id} has no background`);
  return background.src;
}
