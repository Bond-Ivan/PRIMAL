export type KingTextureId =
  | "base"
  | "smoke"
  | "volcano"
  | "distant"
  | "mid"
  | "master"
  | "closeup"
  | "ferns"
  | "boulders"
  | "tree"
  | "reveal";

export interface KingRect {
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
}

export interface KingLayout {
  width: number;
  height: number;
  rects: Record<KingTextureId, KingRect>;
  anchors: {
    vent: [number, number];
    smoke: [number, number];
    feet: Array<[number, number]>;
    groundSourceFeet: Array<[number, number]>;
    eye: [number, number];
  };
  camera: {
    progress: number;
    translationX: number;
    panY: number;
    pointerX: number;
    pointerY: number;
    zoom: number;
  };
  integration: {
    baseline: number;
    distantFeatherPx: number;
    midFeatherPx: number;
    volcanoFeatherPx: number;
    smokeScaleRatio: number;
  };
}

export declare const dimensions: Record<KingTextureId, [number, number]>;
export declare const factors: Record<string, number>;
export declare const pointerTravel: Record<KingTextureId, number>;
