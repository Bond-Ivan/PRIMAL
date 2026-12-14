import type { SceneId } from "../types/scene";

export type AudioChannel =
  "ambience" | "creatures" | "environment" | "interface" | "music";
export type AudioCue = {
  channel: AudioChannel;
  kind: "loop" | "one-shot";
  /** Added only after an asset has cleared the Stage 10.2 rights and quality review. */
  src?: string;
  cooldownMs?: number;
  /** Linear per-cue gain is derived from this bounded mix adjustment. */
  gainDb?: number;
};

export const audioAssets = {
  "dawn-wind": {
    src: "/audio/dawn-wind.m4a",
    gainDb: 9,
    channel: "ambience",
    kind: "loop",
  },
  "dawn-herd": {
    src: "/audio/dawn-herd.m4a",
    gainDb: 4,
    channel: "creatures",
    kind: "loop",
  },
  "dawn-call": { channel: "creatures", kind: "one-shot", cooldownMs: 9000 },
  "forest-bed": {
    src: "/audio/forest-bed.m4a",
    gainDb: 15,
    channel: "ambience",
    kind: "loop",
  },
  "forest-foliage": {
    src: "/audio/forest-foliage.m4a",
    gainDb: 16,
    channel: "environment",
    kind: "loop",
  },
  "forest-creature": {
    channel: "creatures",
    kind: "one-shot",
    cooldownMs: 7000,
  },
  "sky-wind": {
    src: "/audio/sky-wind.m4a",
    gainDb: 12,
    channel: "ambience",
    kind: "loop",
  },
  "sky-wingbeats": {
    src: "/audio/sky-wingbeats.m4a",
    gainDb: 12,
    channel: "creatures",
    kind: "one-shot",
    cooldownMs: 2800,
  },
  "sky-call": { channel: "creatures", kind: "one-shot", cooldownMs: 8000 },
  "river-flow": {
    src: "/audio/river-flow.m4a",
    gainDb: 18,
    channel: "ambience",
    kind: "loop",
  },
  "river-deep": {
    src: "/audio/river-deep.m4a",
    gainDb: 23,
    channel: "environment",
    kind: "loop",
  },
  "river-crocodilian": {
    src: "/audio/river-crocodilian.m4a",
    gainDb: -3,
    channel: "creatures",
    kind: "one-shot",
    cooldownMs: 9000,
  },
  "ocean-bed": {
    src: "/audio/ocean-bed.m4a",
    gainDb: 9,
    channel: "ambience",
    kind: "loop",
  },
  "ocean-resonance": {
    src: "/audio/ocean-resonance.m4a",
    gainDb: 5,
    channel: "environment",
    kind: "loop",
  },
  "ocean-mosasaur": {
    channel: "creatures",
    kind: "one-shot",
    cooldownMs: 10000,
  },
  "king-volcanic": {
    src: "/audio/king-volcanic.m4a",
    gainDb: 10,
    channel: "ambience",
    kind: "loop",
  },
  "king-rumble": {
    src: "/audio/king-rumble.m4a",
    gainDb: 6,
    channel: "environment",
    kind: "loop",
  },
  "king-breath": {
    src: "/audio/king-breath.m4a",
    channel: "creatures",
    kind: "one-shot",
    cooldownMs: 7000,
  },
  "king-roar": {
    src: "/audio/king-roar.m4a",
    channel: "creatures",
    kind: "one-shot",
    cooldownMs: 15000,
  },
  "archive-room": {
    src: "/audio/archive-room.m4a",
    gainDb: 12,
    channel: "ambience",
    kind: "loop",
  },
  "species-room": {
    src: "/audio/species-room.m4a",
    gainDb: 12,
    channel: "ambience",
    kind: "loop",
  },
  "about-air": {
    src: "/audio/about-air.m4a",
    gainDb: 12,
    channel: "ambience",
    kind: "loop",
  },
  "ui-confirm": { channel: "interface", kind: "one-shot", cooldownMs: 350 },
} satisfies Record<string, AudioCue>;

export type AudioCueId = keyof typeof audioAssets;
export type AudioEnvironment = {
  id: string;
  loops: readonly AudioCueId[];
  fadeMs: number;
};

export const audioEnvironments = {
  dawn: { id: "dawn", loops: ["dawn-wind", "dawn-herd"], fadeMs: 1500 },
  forest: {
    id: "forest",
    loops: ["forest-bed", "forest-foliage"],
    fadeMs: 1500,
  },
  sky: { id: "sky", loops: ["sky-wind"], fadeMs: 1600 },
  river: { id: "river", loops: ["river-flow"], fadeMs: 1400 },
  "river-deep": {
    id: "river-deep",
    loops: ["river-deep"],
    fadeMs: 1300,
  },
  ocean: {
    id: "ocean",
    loops: ["ocean-bed", "ocean-resonance"],
    fadeMs: 1700,
  },
  king: {
    id: "king",
    loops: ["king-volcanic", "king-rumble"],
    fadeMs: 1600,
  },
  archive: {
    id: "archive",
    loops: ["archive-room"],
    fadeMs: 1100,
  },
  species: {
    id: "species",
    loops: ["species-room"],
    fadeMs: 1100,
  },
  about: { id: "about", loops: ["about-air"], fadeMs: 1100 },
  silent: { id: "silent", loops: [], fadeMs: 500 },
} as const satisfies Record<string, AudioEnvironment>;

export function resolveAudioEnvironment(
  pathname: string,
  chapterId: SceneId,
  riverPhase?: string | null,
): AudioEnvironment {
  if (pathname === "/archive") return audioEnvironments.archive;
  if (pathname.startsWith("/archive/")) return audioEnvironments.species;
  if (pathname === "/about") return audioEnvironments.about;
  if (pathname !== "/") return audioEnvironments.silent;
  if (chapterId === 1) return audioEnvironments.dawn;
  if (chapterId === 2) return audioEnvironments.forest;
  if (chapterId === 3) return audioEnvironments.sky;
  if (chapterId === 4)
    return riverPhase === "2"
      ? audioEnvironments["river-deep"]
      : audioEnvironments.river;
  if (chapterId === 5) return audioEnvironments.ocean;
  return audioEnvironments.king;
}

export const hasProductionAudio = Object.values(audioAssets).some(
  (cue) => "src" in cue && Boolean(cue.src),
);
