export type OceanBeat = "ancient" | "approach" | "leviathan";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smoothstep = (start: number, end: number, value: number) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

export function oceanChapterProgress(
  top: number,
  height: number,
  viewportHeight: number,
) {
  return clamp(-top / Math.max(1, height - viewportHeight));
}

export function sampleOcean(progress: number, width: number, height: number) {
  const p = clamp(progress);
  const portrait = width <= 700 && height > width;
  const reveal = smoothstep(0.18, 0.78, p);
  const departure = smoothstep(0.87, 1, p);
  const startScale = portrait ? 0.4 : 0.452;
  const startX = portrait ? 0.23 : 0.205;
  const startY = portrait ? 0.03 : 0.1;
  return {
    beat: (p < 0.2
      ? "ancient"
      : p < 0.78
        ? "approach"
        : "leviathan") as OceanBeat,
    reveal,
    introOpacity: 1 - smoothstep(0.25, 0.46, p),
    finaleOpacity: smoothstep(0.7, 0.86, p) * (1 - departure * 0.22),
    entranceOpacity: 0.36 * (1 - smoothstep(0, 0.09, p)),
    mosasaurX: (1 - reveal) * startX * width,
    mosasaurY: (1 - reveal) * startY * height,
    mosasaurScale: startScale + (1 - startScale) * reveal,
    mosasaurOpacity: 0.62 + 0.38 * reveal,
    mosasaurBrightness: 0.53 + 0.43 * reveal,
    mosasaurSaturation: 0.52 + 0.43 * reveal,
    midgroundY: reveal * (portrait ? 0.015 : 0.08) * height,
    leftRockX: -reveal * (portrait ? 0.15 : 0.115) * width,
    rightRockX: reveal * (portrait ? 0.15 : 0.115) * width,
    baseScale: 1 + reveal * 0.035,
    baseY: reveal * 0.014 * height,
    fishFarX: -reveal * 0.018 * width,
    fishNearX: -reveal * 0.035 * width,
  };
}

export const oceanPointerAmplitudes = {
  base: [14, 9],
  fishFar: [21, 13],
  mosasaur: [37, 23],
  midground: [48, 28],
  fishNear: [50, 26],
  rockLeft: [105, 40],
  rockRight: [105, 40],
} as const;
