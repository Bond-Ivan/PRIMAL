import { describe, expect, it } from "vitest";
import {
  activeCounts,
  atmosphereVisibility,
  resolveAtmosphere,
} from "../src/animations/atmosphere/config";
import {
  advanceLeaf,
  createLeafSpecs,
  updateLeafPose,
  type LeafPose,
} from "../src/animations/atmosphere/motion";

const pose = (): LeafPose => ({
  x: 0,
  y: 0,
  angle: 0,
  scaleX: 1,
  scaleY: 1,
  opacity: 0,
});

describe("contextual atmosphere", () => {
  it("limits density by scene and viewport without putting leaves in incompatible worlds", () => {
    expect(resolveAtmosphere("/", 2)).toBe("forest");
    expect(resolveAtmosphere("/", 3)).toBe("none");
    expect(resolveAtmosphere("/", 5)).toBe("none");
    expect(resolveAtmosphere("/", 6)).toBe("none");
    expect(resolveAtmosphere("/archive/mosasaurus", 1)).toBe("none");
    expect(activeCounts("forest", 1440)).toEqual([3, 4, 2]);
    expect(activeCounts("forest", 768)).toEqual([2, 3, 1]);
    expect(activeCounts("forest", 390)).toEqual([2, 2, 1]);
    expect(atmosphereVisibility("forest", 0, 900, 4, 0)).toBe(0);
    expect(atmosphereVisibility("river", 0, 900, 0, 0.75)).toBe(0);
  });

  it("uses three planes with independent lifecycles and depth-weighted camera motion", () => {
    const specs = createLeafSpecs();
    expect(new Set(specs.map((spec) => spec.plane))).toEqual(
      new Set(["far", "middle", "foreground"]),
    );
    expect(new Set(specs.map((spec) => spec.age)).size).toBeGreaterThan(6);
    expect(new Set(specs.map((spec) => spec.path)).size).toBe(3);
    const far = specs.find((spec) => spec.plane === "far")!;
    const near = specs.find((spec) => spec.plane === "foreground")!;
    const farStill = updateLeafPose(far, 1440, 900, 0, 0, 0, 0, 0, pose());
    const farShift = updateLeafPose(far, 1440, 900, 0, 0, 1, 0, 0, pose());
    const nearStill = updateLeafPose(near, 1440, 900, 0, 0, 0, 0, 0, pose());
    const nearShift = updateLeafPose(near, 1440, 900, 0, 0, 1, 0, 0, pose());
    expect(nearShift.x - nearStill.x).toBeGreaterThan(farShift.x - farStill.x);
    far.age = far.lifetime - 0.01;
    advanceLeaf(far, 0.02);
    expect(far.cycle).toBe(1);
    expect(far.age).toBeLessThan(0.02);
  });
});
