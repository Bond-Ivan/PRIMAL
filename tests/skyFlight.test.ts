import { describe, expect, it } from "vitest";
import { sampleDistantFlyers } from "../src/scenes/sky/skyFlock";
import { sampleSkyFlight, skyPhase } from "../src/scenes/sky/skyFlight";

describe("Chapter 03 flight direction", () => {
  it("visits five phases with continuous position and perspective depth", () => {
    expect([0, 0.18, 0.38, 0.6, 0.85].map(skyPhase)).toEqual([1, 2, 3, 4, 5]);
    for (const mobile of [false, true]) {
      let last = sampleSkyFlight(0, 0, mobile);
      for (let step = 1; step <= 1000; step++) {
        const next = sampleSkyFlight(step / 1000, 0, mobile);
        expect(next.distance).toBeLessThanOrEqual(last.distance + 0.001);
        expect(next.scale).toBeGreaterThanOrEqual(last.scale - 0.001);
        expect(Math.abs(next.x - last.x)).toBeLessThan(0.02);
        expect(Math.abs(next.y - last.y)).toBeLessThan(0.02);
        expect(Math.abs(next.scale - last.scale)).toBeLessThan(0.02);
        expect(next.approachScale).toBeGreaterThanOrEqual(
          last.approachScale - 0.001,
        );
        expect(next.approachScale / last.approachScale).toBeLessThan(1.04);
        last = next;
      }
      expect(last.approachScale).toBeCloseTo(mobile ? 29 : 17, 3);
    }
  });

  it("keeps autonomous motion independent of reversible scroll direction", () => {
    const first = sampleSkyFlight(0.52, 3, false);
    const later = sampleSkyFlight(0.52, 12, false);
    expect(later.distance).toBe(first.distance);
    expect(later.scale).toBe(first.scale);
    expect(
      Math.abs(later.x - first.x) + Math.abs(later.y - first.y),
    ).toBeGreaterThan(0.003);
    expect(sampleSkyFlight(0.52, 3, false)).toEqual(first);
    expect(
      sampleSkyFlight(0.74, 3, false).scriptedWing?.weight,
    ).toBeGreaterThan(0);
    expect(sampleSkyFlight(0.74, 3, false).scriptedWing?.weight).toBeLessThan(
      1,
    );
    expect(
      sampleSkyFlight(0.8, 3, false).scriptedWing?.weight ?? 0,
    ).toBeLessThan(1);
  });

  it("settles the main wings before the camera reaches the close view", () => {
    for (const mobile of [false, true]) {
      const distant = sampleSkyFlight(0.74, 4.88, mobile);
      const close = sampleSkyFlight(0.9, 4.88, mobile);
      expect(distant.scriptedWing?.weight).toBeLessThan(1);
      expect(close.approachScale).toBeGreaterThan(2);
      expect(close.scriptedWing?.weight).toBe(1);
      expect(Math.abs(close.scriptedWing?.deflection ?? 1)).toBe(0);
    }
  });

  it("gives two distant flyers distinct paths and wingbeat clocks", () => {
    const initial = sampleDistantFlyers(0, 0, false);
    const later = sampleDistantFlyers(0, 6, false);
    expect(initial).toHaveLength(2);
    expect(initial[0].width).not.toBe(initial[1].width);
    expect(initial[0].y).not.toBe(initial[1].y);
    expect(initial[0].flap).not.toBe(initial[1].flap);
    expect(later[0].x - initial[0].x).not.toBeCloseTo(
      later[1].x - initial[1].x,
      2,
    );
  });
});
