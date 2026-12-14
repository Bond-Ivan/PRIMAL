import { describe, expect, it } from "vitest";
import {
  oceanChapterProgress,
  oceanPointerAmplitudes,
  sampleOcean,
} from "../src/scenes/ocean/oceanMotion";

describe("Chapter 05 camera", () => {
  it("keeps one continuous reveal between an ocean view and a full animal view", () => {
    const beginning = sampleOcean(0, 1440, 900);
    const middle = sampleOcean(0.5, 1440, 900);
    const finale = sampleOcean(0.82, 1440, 900);
    expect([beginning.beat, middle.beat, finale.beat]).toEqual([
      "ancient",
      "approach",
      "leviathan",
    ]);
    expect(beginning.mosasaurScale).toBeLessThan(middle.mosasaurScale);
    expect(middle.mosasaurScale).toBeLessThan(finale.mosasaurScale);
    expect(finale.mosasaurScale).toBe(1);
    expect(beginning.mosasaurX).toBeGreaterThan(middle.mosasaurX);
    expect(middle.mosasaurX).toBeGreaterThan(finale.mosasaurX);
    expect(sampleOcean(0.5, 1440, 900)).toEqual(middle);
  });

  it("retains portrait framing and distinct depth amplitudes", () => {
    const start = sampleOcean(0, 390, 844);
    const end = sampleOcean(0.85, 390, 844);
    expect(start.mosasaurScale).toBe(0.4);
    expect(end.mosasaurScale).toBe(1);
    expect(end.leftRockX).toBeLessThan(0);
    expect(end.rightRockX).toBeGreaterThan(0);
    expect(oceanPointerAmplitudes.base[0]).toBeLessThan(
      oceanPointerAmplitudes.mosasaur[0],
    );
    expect(oceanPointerAmplitudes.mosasaur[0]).toBeLessThan(
      oceanPointerAmplitudes.rockLeft[0],
    );
    expect(oceanChapterProgress(-2200, 3200, 1000)).toBe(1);
  });
});
