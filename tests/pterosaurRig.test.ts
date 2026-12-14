import { describe, expect, it } from "vitest";
import {
  CYCLE_SECONDS,
  WINGBEAT_AMPLITUDE,
  sampleFlight,
  staticFlight,
} from "../src/scenes/sky/pterosaurAnimator";
import {
  MESH_TRIANGLES,
  MESH_VERTICES,
  deformPoint,
  meshIndices,
  minimumTriangleArea,
  wingVertices,
} from "../src/scenes/sky/pterosaurMesh";
import {
  GLIDE_OFFSET_Y,
  RIG_HEIGHT,
  RIG_WIDTH,
  wings,
} from "../src/scenes/sky/pterosaurRigConfig";

describe("pterosaur rig geometry", () => {
  it("registers two distinct wings on the common extended canvas", () => {
    expect([RIG_WIDTH, RIG_HEIGHT, GLIDE_OFFSET_Y]).toEqual([2172, 1764, 520]);
    expect(wings.left.shoulder).not.toEqual(wings.right.shoulder);
    expect(wings.left.tip.x).toBeLessThan(wings.left.shoulder.x);
    expect(wings.right.tip.x).toBeGreaterThan(wings.right.shoulder.x);
    for (const side of ["left", "right"] as const) {
      expect(deformPoint(side, wings[side].shoulder, 1)).toEqual(
        wings[side].shoulder,
      );
      expect(deformPoint(side, wings[side].shoulder, -1)).toEqual(
        wings[side].shoulder,
      );
      const mapping = wings[side];
      const upperArm = {
        x: (mapping.shoulder.x + mapping.elbow.x) / 2,
        y: (mapping.shoulder.y + mapping.elbow.y) / 2,
      };
      for (const pose of [-1, 0, 1]) {
        expect(deformPoint(side, mapping.elbow, pose)).toEqual(mapping.elbow);
        expect(deformPoint(side, upperArm, pose)).toEqual(upperArm);
        const tip = deformPoint(side, mapping.tip, pose);
        expect(
          Math.hypot(tip.x - mapping.elbow.x, tip.y - mapping.elbow.y),
        ).toBeCloseTo(
          Math.hypot(
            mapping.tip.x - mapping.elbow.x,
            mapping.tip.y - mapping.elbow.y,
          ),
          3,
        );
      }
      expect(deformPoint(side, mapping.tip, 1).y).toBeLessThan(mapping.tip.y);
      expect(deformPoint(side, mapping.tip, -1).y).toBeGreaterThan(
        mapping.tip.y,
      );
    }
  });

  it("keeps the canonical UVs and every triangle valid through both strokes", () => {
    const indices = meshIndices();
    expect(indices.length).toBe(MESH_TRIANGLES * 3);
    for (const side of ["left", "right"] as const) {
      const neutral = wingVertices(side, 0);
      expect(neutral.length).toBe(MESH_VERTICES * 4);
      for (let step = -20; step <= 20; step++) {
        const vertices = wingVertices(side, step / 20);
        expect(minimumTriangleArea(vertices, indices)).toBeGreaterThan(0);
        for (let index = 0; index < vertices.length; index += 4) {
          expect(Number.isFinite(vertices[index])).toBe(true);
          expect(Number.isFinite(vertices[index + 1])).toBe(true);
          expect(vertices[index + 2]).toBe(neutral[index + 2]);
          expect(vertices[index + 3]).toBe(neutral[index + 3]);
        }
      }
    }
  });

  it("glides for most of the cycle and joins phase boundaries continuously", () => {
    expect(staticFlight().deflection).toBe(0);
    expect(sampleFlight(2).state).toBe("GLIDING");
    expect(sampleFlight(4.88).deflection).toBeCloseTo(WINGBEAT_AMPLITUDE, 3);
    expect(sampleFlight(6.1).deflection).toBeCloseTo(-WINGBEAT_AMPLITUDE, 3);
    for (const boundary of [0, 4.25, 4.88, 5.51, 6.1, 6.75, CYCLE_SECONDS]) {
      const before = sampleFlight(boundary - 0.001).deflection;
      const after = sampleFlight(boundary + 0.001).deflection;
      expect(Math.abs(after - before)).toBeLessThan(0.005);
    }
  });
});
