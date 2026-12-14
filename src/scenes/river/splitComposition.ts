export const splitSource = { width: 1671, height: 941, centerBoundary: 566 };

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

// The waterline travels with the camera, then rises during the descent.
export function splitWaterlineRatio(progress: number) {
  const p = clamp(progress);
  // Keep the incoming line behind the upward reveal until it meets the
  // crocodilian river surface; this prevents two visible waterlines.
  if (p < 0.08) return 0.66;
  if (p < 0.22) return 0.66 - 0.16 * smooth((p - 0.08) / 0.14);
  if (p < 0.46) return 0.5;
  if (p < 0.75) return 0.5 - 0.3 * smooth((p - 0.46) / 0.29);
  return 0.2;
}

export function splitFraming(
  width: number,
  height: number,
  progress: number,
  centerBoundary = splitSource.centerBoundary,
) {
  const intro = smooth(progress / 0.22);
  const dive = smooth((progress - 0.46) / 0.29);
  const waterline = splitWaterlineRatio(progress);
  const boundary = centerBoundary / splitSource.height;
  const scale = Math.max(
    1.53 - intro * 0.25 + dive * 0.79,
    waterline / boundary + 0.025,
    (1 - waterline) / (1 - boundary) + 0.025,
  );
  const sourceScale =
    Math.max(width / splitSource.width, height / splitSource.height) * scale;
  const drawnHeight = splitSource.height * sourceScale;
  const top = (height - drawnHeight) / 2;
  const waterlineY = waterline * height;
  return {
    scale,
    sourceScale,
    offsetY: waterlineY - top - centerBoundary * sourceScale,
    waterline: waterlineY,
  };
}
