export type SceneId = 1 | 2 | 3 | 4 | 5 | 6;
export type LayerPlane =
  "background" | "far" | "middle" | "creature" | "foreground" | "atmosphere";

export interface LayerMotion {
  pointerX: number;
  pointerY: number;
  scrollX: number;
  scrollY: number;
  scaleFrom: number;
  scaleTo: number;
  cameraZ: number;
  smoothing: number;
}

export interface SceneLayerConfig {
  id: string;
  src: string;
  webSrc?: string;
  plane: LayerPlane;
  order: number;
  position: {
    xPercent: number;
    yPercent: number;
    anchor: "center" | "bottom" | "top";
  };
  motion: LayerMotion;
  originalScrollCue: string;
  role: string;
}

export interface SceneAudioConfig {
  music?: string;
  ambience: string[];
  oneShots: string[];
  editorialCue: string;
}

export interface SceneConfig {
  id: SceneId;
  slug: string;
  title: string;
  era: string;
  description: string;
  narrativeBeat: string;
  durationVh: number;
  layers: SceneLayerConfig[];
  transition: {
    kind: "editorial-placeholder";
    nextSceneId?: SceneId;
    cue: string;
  };
  audio: SceneAudioConfig;
}
