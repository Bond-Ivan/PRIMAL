import type { KingLayout } from "./layout.mjs";

export type KingShot = "intro" | "closeup" | "full";
export type KingPhase = "valley" | "encounter" | "king";
export interface KingCinematicState {
  progress: number;
  shot: KingShot;
  phase: KingPhase;
  title: string;
  rockProgress: number;
  peek: number;
  shadowOpacity: number;
  covered: boolean;
  pointerGain: number;
}
export type KingCinematicLayout = KingLayout & {
  cinematic: KingCinematicState;
};
export declare const CUTS: Readonly<{
  introToCloseup: number;
  closeupToFull: number;
}>;
export declare function pointerGain(progress: number): number;
export declare const PHASES: ReadonlyArray<{
  id: KingPhase;
  title: string;
  from: number;
  to: number;
}>;
export declare function cinematicState(
  progress: number,
  width: number,
  height: number,
): KingCinematicState;
export declare function cinematicLayout(
  width: number,
  height: number,
  progress: number,
  options?: {
    zoom?: number;
    panY?: number;
    pointerX?: number;
    pointerY?: number;
    forceShot?: KingShot | null;
  },
): KingCinematicLayout;
