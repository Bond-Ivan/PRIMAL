/** Typed adaptation of the supplied Stage 6.0 rig/pose.mjs. Coordinates are top-left source pixels. */
import suppliedConfig from "./mosasaur-rig.json";

export interface MosasaurRigConfig {
  texture: { size: number[]; sourceOffset: number[] };
  grid: {
    columns: number;
    rows: number;
    xPx: number[];
    yPx: number[];
    weights: number[];
  };
  motion: {
    periodSeconds: number;
    recommendedStrength: number;
    validatedMaxStrength: number;
    tail: {
      sourceStartX: number;
      sourceFullX: number;
      phaseLagRadians: number;
      screenDxAmplitudePx: number;
      screenDyAmplitudePx: number;
    };
    fins: {
      id: string;
      pivotSourcePx: number[];
      tipReferenceSourcePx: number[];
      amplitudeDegrees: number;
      phaseOffsetRadians: number;
    }[];
  };
}

export const mosasaurConfig: MosasaurRigConfig = suppliedConfig;

export function createMosasaurRig(config: MosasaurRigConfig = mosasaurConfig) {
  const { grid, texture, motion } = config;
  const { columns: C, rows: R, xPx, yPx, weights } = grid;
  const count = C * R;
  if (weights.length !== count * 5 || xPx.length !== C || yPx.length !== R)
    throw new Error("Invalid mosasaur grid");
  const rest = new Float32Array(count * 2);
  const uv = new Float32Array(count * 2);
  const positions = new Float32Array(count * 2);
  const indices = new Uint16Array((C - 1) * (R - 1) * 6);
  const [W, H] = texture.size;
  const [ox, oy] = texture.sourceOffset;
  let t = 0;
  for (let j = 0; j < R; j++)
    for (let i = 0; i < C; i++) {
      const k = j * C + i;
      const x = xPx[i];
      const y = yPx[j];
      rest[2 * k] = x;
      rest[2 * k + 1] = y;
      uv[2 * k] = (x + 0.5) / W;
      uv[2 * k + 1] = (y + 0.5) / H;
      if (i < C - 1 && j < R - 1) {
        indices[t++] = k;
        indices[t++] = k + 1;
        indices[t++] = k + C;
        indices[t++] = k + 1;
        indices[t++] = k + C + 1;
        indices[t++] = k + C;
      }
    }
  positions.set(rest);
  const tail = motion.tail;
  const clamp = (value: number, min: number, max: number) =>
    Math.max(min, Math.min(max, value));
  const fins = motion.fins.map((fin) => ({
    ...fin,
    x: fin.pivotSourcePx[0] + ox,
    y: fin.pivotSourcePx[1] + oy,
    rad: (fin.amplitudeDegrees * Math.PI) / 180,
  }));
  function pose(phaseRadians: number, strength = motion.recommendedStrength) {
    if (!Number.isFinite(phaseRadians) || !Number.isFinite(strength))
      throw new Error("Nonfinite mosasaur pose");
    const a = clamp(strength, 0, motion.validatedMaxStrength);
    if (a === 0) {
      positions.set(rest);
      return positions;
    }
    for (let k = 0; k < count; k++) {
      const x = rest[2 * k];
      const y = rest[2 * k + 1];
      const w = 5 * k;
      const s = clamp(
        (x - ox - tail.sourceStartX) / (tail.sourceFullX - tail.sourceStartX),
        0,
        1,
      );
      const p = phaseRadians - tail.phaseLagRadians * s;
      const tw = weights[w] / 255;
      let px = x - a * tail.screenDxAmplitudePx * tw * (1 - Math.cos(p));
      let py = y + a * tail.screenDyAmplitudePx * tw * Math.sin(p);
      for (let f = 0; f < 4; f++) {
        const fin = fins[f];
        const angle =
          fin.rad *
          Math.sin(phaseRadians + fin.phaseOffsetRadians) *
          a *
          (weights[w + f + 1] / 255);
        if (angle === 0) continue;
        const dx = x - fin.x;
        const dy = y - fin.y;
        const c = Math.cos(angle);
        const sn = Math.sin(angle);
        px += (c - 1) * dx - sn * dy;
        py += sn * dx + (c - 1) * dy;
      }
      positions[2 * k] = px;
      positions[2 * k + 1] = py;
    }
    return positions;
  }
  function poseAtTime(seconds: number, strength?: number) {
    return pose((2 * Math.PI * seconds) / motion.periodSeconds, strength);
  }
  function projectSourcePoint(sx: number, sy: number) {
    const x = sx + ox;
    const y = sy + oy;
    if (x < xPx[0] || x > xPx[C - 1] || y < yPx[0] || y > yPx[R - 1])
      return null;
    let i = 0;
    let j = 0;
    while (i < C - 2 && x > xPx[i + 1]) i++;
    while (j < R - 2 && y > yPx[j + 1]) j++;
    const u = (x - xPx[i]) / (xPx[i + 1] - xPx[i]);
    const v = (y - yPx[j]) / (yPx[j + 1] - yPx[j]);
    const k = j * C + i;
    const ix = u + v <= 1 ? [k, k + 1, k + C] : [k + 1, k + C + 1, k + C];
    const bary = u + v <= 1 ? [1 - u - v, u, v] : [1 - v, u + v - 1, 1 - u];
    return [
      ix.reduce((sum, n, b) => sum + bary[b] * positions[n * 2], 0),
      ix.reduce((sum, n, b) => sum + bary[b] * positions[n * 2 + 1], 0),
    ];
  }
  return { rest, uv, indices, positions, pose, poseAtTime, projectSourcePoint };
}
