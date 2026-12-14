import { describe, expect, it } from "vitest";
import { kingChapterProgress } from "../src/scenes/king/kingMotion";
import {
  cinematicLayout,
  cinematicState,
  CUTS,
  PHASES,
  pointerGain,
} from "../src/scenes/king/cinematic-timeline.mjs";

const viewports = [
  [1920, 1080],
  [1440, 900],
  [1600, 900],
  [1280, 720],
  [1024, 768],
  [768, 1024],
  [390, 844],
] as const;

describe("Chapter 06 cinematic geometry", () => {
  it("uses one bounded scroll value for three scenes and the hidden cuts", () => {
    expect(PHASES.map((phase) => phase.id)).toEqual([
      "valley",
      "encounter",
      "king",
    ]);
    expect(kingChapterProgress(0, 3600, 900)).toBe(0);
    expect(kingChapterProgress(-1350, 3600, 900)).toBe(0.5);
    expect(kingChapterProgress(-2700, 3600, 900)).toBe(1);
    expect(kingChapterProgress(-5000, 3600, 900)).toBe(1);
    for (const [width, height] of viewports) {
      expect(cinematicState(0, width, height).shot).toBe("intro");
      expect(cinematicState(0.5, width, height).shot).toBe("closeup");
      expect(cinematicState(1, width, height).shot).toBe("full");
      for (const cut of Object.values(CUTS)) {
        const before = cinematicLayout(width, height, cut - 0.0001);
        const after = cinematicLayout(width, height, cut + 0.0001);
        expect(before.cinematic.covered).toBe(true);
        expect(after.cinematic.covered).toBe(true);
        expect(before.rects.reveal).toEqual(after.rects.reveal);
      }
    }
  });

  it("keeps vent, smoke, feet and base registered on forward and reverse paths", () => {
    for (const [width, height] of viewports) {
      for (const progress of [0, 0.16, 0.325, 0.5, 0.67, 0.82, 1]) {
        const layout = cinematicLayout(width, height, progress);
        expect(cinematicLayout(width, height, progress)).toEqual(layout);
        expect(
          Math.hypot(
            layout.anchors.vent[0] - layout.anchors.smoke[0],
            layout.anchors.vent[1] - layout.anchors.smoke[1],
          ),
        ).toBeLessThan(0.000001);
        const base = layout.rects.base;
        expect(base.x).toBeLessThanOrEqual(0);
        expect(base.y).toBeLessThanOrEqual(0);
        expect(base.x + base.w).toBeGreaterThanOrEqual(width);
        expect(base.y + base.h).toBeGreaterThanOrEqual(height);
        for (const [x, y] of layout.anchors.feet) {
          expect(x).toBeGreaterThan(-width);
          expect(x).toBeLessThan(width * 2);
          expect(y).toBeGreaterThan(0);
          expect(y).toBeLessThan(height * 2);
        }
      }
    }
  });

  it("locks geological shelves to terrain and combines bounded pointer travel with scroll", () => {
    expect(pointerGain(CUTS.introToCloseup)).toBe(0);
    expect(pointerGain(CUTS.closeupToFull)).toBe(0);
    expect(pointerGain(0.5)).toBe(1);
    for (const [width, height] of viewports) {
      const start = cinematicLayout(width, height, 0);
      const rockToGround = start.rects.mid.x - start.rects.base.x;
      for (const progress of [0, 0.2, 0.5, 0.82, 1, 0.5, 0]) {
        const neutral = cinematicLayout(width, height, progress);
        const shifted = cinematicLayout(width, height, progress, {
          pointerX: 1,
          pointerY: -1,
        });
        expect(neutral.rects.mid.x - neutral.rects.base.x).toBeCloseTo(
          rockToGround,
          6,
        );
        expect(neutral.rects.mid.y - neutral.rects.base.y).toBeCloseTo(
          start.rects.mid.y - start.rects.base.y,
          6,
        );
        expect(shifted.rects.mid.x - shifted.rects.base.x).toBeCloseTo(
          rockToGround,
          6,
        );
        expect(shifted.rects.base.x).toBeLessThanOrEqual(0);
        expect(shifted.rects.base.y).toBeLessThanOrEqual(0);
        expect(
          shifted.rects.base.x + shifted.rects.base.w,
        ).toBeGreaterThanOrEqual(width);
        expect(
          shifted.rects.base.y + shifted.rects.base.h,
        ).toBeGreaterThanOrEqual(height);
        expect(shifted.rects.master.x - shifted.rects.base.x).toBeCloseTo(
          neutral.rects.master.x - neutral.rects.base.x,
          6,
        );
        expect(shifted.anchors.smoke[0]).toBeCloseTo(
          shifted.anchors.vent[0],
          6,
        );
        expect(shifted.anchors.smoke[1]).toBeCloseTo(
          shifted.anchors.vent[1],
          6,
        );
        expect(shifted.rects.ferns.x - neutral.rects.ferns.x).toBeGreaterThan(
          shifted.rects.base.x - neutral.rects.base.x,
        );
      }
      for (const cut of Object.values(CUTS)) {
        const left = cinematicLayout(width, height, cut - 0.002, {
          pointerX: -1,
        });
        const right = cinematicLayout(width, height, cut + 0.002, {
          pointerX: 1,
        });
        expect(left.camera.pointerX).toBe(0);
        expect(right.camera.pointerX).toBe(0);
        expect(left.rects.reveal).toEqual(right.rects.reveal);
      }
    }
  });
});
