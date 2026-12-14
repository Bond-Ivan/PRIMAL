import { describe, expect, it } from "vitest";
import { sampleCrocodilian } from "../src/scenes/river/crocodilianMotion";

describe("Chapter 04 crocodilian sequence", () => {
  it("reveals the surface animal monotonically before a separate jaws shot", () => {
    expect(sampleCrocodilian(0).beat).toBe("silent");
    expect(sampleCrocodilian(0).reveal).toBe(0);
    expect(sampleCrocodilian(0).lift).toBe(360);
    expect(sampleCrocodilian(0.22).beat).toBe("eyes");
    expect(sampleCrocodilian(0.22).eyeAlpha).toBeGreaterThan(0);
    expect(sampleCrocodilian(0.22).fullAlpha).toBe(0);
    expect(sampleCrocodilian(0.55).reveal).toBe(1);
    expect(sampleCrocodilian(0.55).jawShot).toBe(false);
    expect(sampleCrocodilian(0.85).jawShot).toBe(true);
    expect(sampleCrocodilian(0.95).beat).toBe("jaws");
    expect(sampleCrocodilian(0.82).splash).toBe(1);
    expect(sampleCrocodilian(0.95).splash).toBeLessThan(0.001);
    let previous = 0;
    for (let step = 0; step <= 84; step++) {
      const reveal = sampleCrocodilian(step / 100).reveal;
      expect(reveal).toBeGreaterThanOrEqual(previous);
      previous = reveal;
    }
  });
});
