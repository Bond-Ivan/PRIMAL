import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import masterConfig from "../assets/scene-06/rig/trex-master.json";
import closeupConfig from "../assets/scene-06/rig/trex-closeup.json";
import fernConfig from "../assets/scene-06/rig/fern-rig.json";
import treeConfig from "../assets/scene-06/rig/tree-rig.json";
// @ts-expect-error Approved JS asset rig has no declaration.
import { createTrexRig } from "../assets/scene-06/rig/trex-rig.mjs";
// @ts-expect-error Approved JS asset rig has no declaration.
import { createFernRig } from "../assets/scene-06/rig/fern-rig.mjs";
// @ts-expect-error Approved JS asset rig has no declaration.
import { createTreeRig } from "../assets/scene-06/rig/tree-rig.mjs";
import { cinematicLayout } from "../src/scenes/king/cinematic-timeline.mjs";

const rigs = [
  [masterConfig, createTrexRig],
  [closeupConfig, createTrexRig],
  [fernConfig, createFernRig],
  [treeConfig, createTreeRig],
] as const;

describe("Chapter 06 prepared GPU geometry", () => {
  it("returns to rest at strength zero and closes every 12-second loop", () => {
    for (const [config, create] of rigs) {
      const rig = create(config);
      rig.poseAtTime(4.1, 0);
      expect(Array.from(rig.positions)).toEqual(Array.from(rig.rest));
      const atStart = Float32Array.from(rig.poseAtTime(0, 1));
      const atEnd = rig.poseAtTime(12, 1);
      for (let i = 0; i < atEnd.length; i++)
        expect(Math.abs(atStart[i] - atEnd[i])).toBeLessThan(0.0001);
    }
  });

  it("keeps the full-body foot anchors planted and the two blinks in phase", () => {
    const master = createTrexRig(masterConfig);
    const closeup = createTrexRig(closeupConfig);
    for (const time of [0, 2, 3.3, 6, 9.2, 11.9]) {
      master.poseAtTime(time, 1);
      for (const [x, y] of masterConfig.anchors.feet) {
        const [px, py] = master.projectSourcePoint(x, y);
        expect(Math.hypot(px - x, py - y)).toBeLessThan(0.02);
      }
      expect(master.blinkAtTime(time, 1)).toBeCloseTo(
        closeup.blinkAtTime(time, 1),
        7,
      );
    }
    expect(master.blinkAtTime(3.3, 1)).toBeGreaterThan(0.99);
    expect(master.blinkAtTime(3.3, 0)).toBe(0);
    expect(master.blinkAtTime(0, 1)).toBe(0);
  });

  it("keeps all mesh triangles oriented through representative poses", () => {
    for (const [config, create] of rigs) {
      const rig = create(config);
      for (const time of [0, 1.8, 3.3, 5.9, 9.2, 11.8]) {
        const p = rig.poseAtTime(time, 1);
        for (let i = 0; i < rig.indices.length; i += 3) {
          const a = rig.indices[i] * 2;
          const b = rig.indices[i + 1] * 2;
          const c = rig.indices[i + 2] * 2;
          const cross =
            (p[b] - p[a]) * (p[c + 1] - p[a + 1]) -
            (p[b + 1] - p[a + 1]) * (p[c] - p[a]);
          expect(cross).toBeGreaterThan(0);
        }
      }
    }
  });

  it("keeps smoke and volcano registration while scroll changes the camera", () => {
    for (const progress of [0, 0.325, 0.5, 0.67, 1]) {
      const q = cinematicLayout(1440, 900, progress);
      expect(
        Math.hypot(
          q.anchors.vent[0] - q.anchors.smoke[0],
          q.anchors.vent[1] - q.anchors.smoke[1],
        ),
      ).toBeLessThan(0.01);
    }
    const rig = createTrexRig(masterConfig);
    const first = Float32Array.from(rig.poseAtTime(5.5, 1));
    cinematicLayout(390, 844, 0.9);
    expect(Array.from(rig.poseAtTime(5.5, 1))).toEqual(Array.from(first));
  });

  it("ships registered motion and emission masks at source resolution", () => {
    for (const [name, width, height] of [
      ["s06-smoke-motion-rgb.png", 1342, 1648],
      ["s06-volcano-lava-mask.png", 1717, 916],
      ["s06-volcano-crater-mask.png", 1717, 916],
    ] as const) {
      const bytes = readFileSync(`public/assets-optimized/scene-06/${name}`);
      expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(bytes.readUInt32BE(16)).toBe(width);
      expect(bytes.readUInt32BE(20)).toBe(height);
    }
  });
});
