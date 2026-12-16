import { describe, expect, it } from "vitest";
import { sampleRiver, sampleRiverLayer } from "../src/scenes/river/riverMotion";

describe("Chapter 04 river approach", () => {
  it("moves through two reversible phases with gradual animal reveals", () => {
    expect(sampleRiver(0).phase).toBe(1);
    expect(sampleRiver(0.32).phase).toBe(2);
    expect(sampleRiver(1).phase).toBe(2);
    let far = 0;
    let near = 0;
    for (let step = 0; step <= 100; step++) {
      const sample = sampleRiver(step / 100);
      expect(sample.farReveal).toBeGreaterThanOrEqual(far);
      expect(sample.nearReveal).toBeGreaterThanOrEqual(near);
      far = sample.farReveal;
      near = sample.nearReveal;
    }
    expect(sampleRiver(0.24).farReveal).toBeGreaterThan(
      sampleRiver(0.24).nearReveal,
    );
    expect(sampleRiver(0.56).nearReveal).toBe(1);
  });

  it("keeps the river stable while mountain planes and canopy move independently", () => {
    const input = {
      pointerX: 1,
      pointerY: 0.5,
      idleX: 1,
      idleY: 1,
      motion: true,
      quality: "full" as const,
      compact: false,
    };
    const world = sampleRiverLayer("world", 0.56, input);
    const canopy = sampleRiverLayer("canopy", 0.56, input);
    expect(world.scrollX).toBe(0);
    expect(world.scrollY).toBe(0);
    expect(world.pointerX).toBe(-11);
    expect(world.pointerY).toBe(-3.5);
    expect(world.idleX).toBe(0);
    const mountainFar = sampleRiverLayer("mountainFar", 0.56, input);
    const mountainMid = sampleRiverLayer("mountainMid", 0.56, input);
    const mountainNear = sampleRiverLayer("mountainNear", 0.56, input);
    expect(mountainFar.scrollY).toBeLessThan(mountainMid.scrollY);
    expect(mountainMid.scrollY).toBeLessThan(mountainNear.scrollY);
    expect(mountainFar.pointerX).toBeGreaterThan(mountainMid.pointerX);
    expect(mountainMid.pointerX).toBeGreaterThan(mountainNear.pointerX);
    expect(Math.abs(canopy.pointerX - world.pointerX)).toBeLessThanOrEqual(5);
    expect(Math.abs(canopy.pointerY - world.pointerY)).toBeLessThanOrEqual(1);
    expect(Math.abs(canopy.scrollX)).toBeLessThanOrEqual(3);
    expect(Math.abs(canopy.scrollY)).toBeLessThanOrEqual(2);
    const still = sampleRiverLayer("world", 0.56, {
      ...input,
      motion: false,
    });
    expect(Object.values(still).every((value) => value === 0)).toBe(true);
    const rocks = sampleRiverLayer("foregroundRocks", 0.56, input);
    expect(rocks.scrollX).toBeLessThan(0);
    expect(rocks.scrollY).toBeGreaterThan(0);
    expect(rocks.idleX).toBe(0);
    expect(rocks.idleY).toBe(0);
    expect(sampleRiver(0.56).phase).toBe(2);
  });
});
