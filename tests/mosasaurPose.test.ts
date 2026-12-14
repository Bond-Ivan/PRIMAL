import { describe, expect, it } from "vitest";
import {
  createMosasaurRig,
  mosasaurConfig,
} from "../src/scenes/ocean/mosasaurPose";

const distance = (a: number[], b: number[]) =>
  Math.hypot(a[0] - b[0], a[1] - b[1]);

describe("prepared mosasaur mesh", () => {
  it("keeps source coordinates, UVs and a single immutable topology", () => {
    const rig = createMosasaurRig();
    expect(rig.rest.length / 2).toBe(10419);
    expect(rig.indices.length / 3).toBe(20400);
    expect(rig.uv.length).toBe(rig.rest.length);
    expect(rig.projectSourcePoint(400, 350)).toEqual([512, 526]);
    expect(rig.projectSourcePoint(-200, 350)).toBeNull();
    const originalIndices = rig.indices;
    const originalUv = rig.uv;
    rig.poseAtTime(1.2, 0.9);
    expect(rig.indices).toBe(originalIndices);
    expect(rig.uv).toBe(originalUv);
  });

  it("moves the tail and four fins without moving the head or flipping triangles", () => {
    const rig = createMosasaurRig();
    const period = mosasaurConfig.motion.periodSeconds;
    const head: number[][] = [];
    const tail: number[][] = [];
    const finTips: number[][][] = mosasaurConfig.motion.fins.map(() => []);
    for (const strength of [0.9, 1.15]) {
      for (let phase = 0; phase < 8; phase++) {
        rig.poseAtTime((phase / 8) * period, strength);
        head.push(rig.projectSourcePoint(400, 350)!);
        tail.push(rig.projectSourcePoint(2050, 380)!);
        mosasaurConfig.motion.fins.forEach((fin, index) => {
          finTips[index].push(
            rig.projectSourcePoint(
              ...(fin.tipReferenceSourcePx as [number, number]),
            )!,
          );
        });
        for (let i = 0; i < rig.indices.length; i += 3) {
          const a = rig.indices[i] * 2;
          const b = rig.indices[i + 1] * 2;
          const c = rig.indices[i + 2] * 2;
          const area =
            (rig.positions[b] - rig.positions[a]) *
              (rig.positions[c + 1] - rig.positions[a + 1]) -
            (rig.positions[b + 1] - rig.positions[a + 1]) *
              (rig.positions[c] - rig.positions[a]);
          expect(area).toBeGreaterThan(0);
        }
      }
    }
    expect(
      Math.max(...head.map((point) => distance(point, head[0]))),
    ).toBeLessThan(0.1);
    expect(
      Math.max(...tail.map((point) => distance(point, tail[0]))),
    ).toBeGreaterThan(18);
    for (const tips of finTips)
      expect(
        Math.max(...tips.map((point) => distance(point, tips[0]))),
      ).toBeGreaterThan(1);
    rig.poseAtTime(period, 0.9);
    const start = rig.projectSourcePoint(2050, 380)!;
    rig.poseAtTime(0, 0.9);
    expect(distance(start, rig.projectSourcePoint(2050, 380)!)).toBeLessThan(
      0.01,
    );
  });
});
