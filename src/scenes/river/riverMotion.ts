import { riverLayers, type RiverMotionLayerId } from "./riverConfig";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

export type RiverPhase = 1 | 2;

export function sampleRiver(progress: number) {
  const p = clamp(progress);
  const approach = smooth(p / 0.48);
  const farReveal = smooth((p - 0.12) / 0.29);
  const nearReveal = smooth((p - 0.24) / 0.29);
  return {
    phase: (p < 0.32 ? 1 : 2) as RiverPhase,
    approach,
    farReveal,
    nearReveal,
    cameraScale: 1.085 + 0.025 * approach,
    cameraY: -20 * approach,
  };
}

export interface RiverInput {
  pointerX: number;
  pointerY: number;
  idleX: number;
  idleY: number;
  motion: boolean;
  quality: "full" | "light";
  compact: boolean;
}

export function sampleRiverLayer(
  id: RiverMotionLayerId,
  progress: number,
  input: RiverInput,
) {
  const layer = riverLayers.find((item) => item.id === id)!;
  const reveal = sampleRiver(progress).approach;
  const pointerFactor = input.motion ? (input.compact ? 0 : 1) : 0;
  const idleFactor = input.motion ? (input.quality === "light" ? 0.45 : 1) : 0;
  return {
    scrollX: input.motion ? layer.scrollX * reveal : 0,
    scrollY: input.motion ? layer.scrollY * reveal : 0,
    pointerX: -input.pointerX * layer.pointerX * pointerFactor,
    pointerY: -input.pointerY * layer.pointerY * pointerFactor,
    idleX: input.idleX * layer.idle * idleFactor,
    idleY: input.idleY * layer.idle * idleFactor,
  };
}
