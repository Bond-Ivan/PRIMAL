const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

export type CrocodilianBeat =
  "silent" | "eyes" | "predator" | "approach" | "jaws";

export const crocodilianAnchors = {
  leftEye: { x: 485, y: 395 },
  rightEye: { x: 1037, y: 395 },
  muzzle: { x: 790, y: 650 },
  leftShoulder: { x: 335, y: 535 },
  rightShoulder: { x: 1420, y: 530 },
  jawFront: { x: 690, y: 722 },
  jawRear: { x: 1460, y: 650 },
  jawEye: { x: 835, y: 228 },
} as const;

export function sampleCrocodilian(progress: number) {
  const p = clamp(progress);
  const reveal = smooth((p - 0.08) / 0.3);
  const jawShot = p >= 0.82;
  const splash = Math.exp(-Math.pow((p - 0.82) / 0.034, 2));
  const approach = smooth((p - 0.64) / 0.18);
  const beat: CrocodilianBeat =
    p < 0.16
      ? "silent"
      : p < 0.34
        ? "eyes"
        : p < 0.68
          ? "predator"
          : p < 0.82
            ? "approach"
            : "jaws";
  return {
    progress: p,
    beat,
    reveal,
    eyeAlpha: smooth((p - 0.16) / 0.11),
    bridgeAlpha: smooth((p - 0.16) / 0.1),
    fullAlpha: smooth((p - 0.25) / 0.19),
    lift: 360 * (1 - reveal),
    jawShot,
    splash,
    cameraScale: jawShot ? 1.025 : 1.05 + approach * 0.14,
    cameraY: jawShot ? 0 : -10 - approach * 24,
    waterline: jawShot ? 0.765 : 0.621,
    rippleStrength: reveal * (jawShot ? 0.7 : 0.44) + splash * 0.4,
  };
}
