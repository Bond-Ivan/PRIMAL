import { describe, expect, it } from "vitest";
import {
  emptyProgress,
  parseProgress,
} from "../src/scenes/dawn/exploration/progress";
import { projectAnchor } from "../src/scenes/dawn/exploration/projection";
import { comparisonGeometry } from "../src/scenes/dawn/exploration/assets";

describe("Stage 2.5 discovery data", () => {
  it("keeps unique known notes and separate chapter completion", () => {
    expect(
      parseProgress({
        version: 1,
        discoveredNoteIds: ["s01-neck", "s01-neck", "s01-support", "unknown"],
        exploredChapterIds: [1, 1, 9],
      }),
    ).toEqual({
      version: 1,
      discoveredNoteIds: ["s01-neck", "s01-support"],
      exploredChapterIds: [1],
    });
    expect(
      parseProgress({
        version: 1,
        discoveredNoteIds: ["s01-neck", "s04-ecosystem", "s04-ecosystem"],
        exploredChapterIds: [1, 4, 5, 6, 7, 8],
      }),
    ).toEqual({
      version: 1,
      discoveredNoteIds: ["s01-neck", "s04-ecosystem"],
      exploredChapterIds: [1, 4, 5, 6],
    });
    expect(parseProgress({ version: 99 })).toEqual(emptyProgress());
    expect(parseProgress(null)).toEqual(emptyProgress());
  });

  it("projects image coordinates through the displayed crop and camera geometry", () => {
    expect(
      projectAnchor(
        { image: "hero", x: 0.5, y: 0.25 },
        {
          rect: { left: 10, top: 20, width: 200, height: 400 },
          naturalWidth: 100,
          naturalHeight: 200,
        },
      ),
    ).toEqual({ x: 110, y: 120 });
    expect(
      projectAnchor(
        { image: "valley", x: 0.5, y: 0.5 },
        {
          rect: { left: 10, top: 20, width: 100, height: 100 },
          naturalWidth: 200,
          naturalHeight: 100,
          objectPositionX: 0.54,
        },
      ),
    ).toEqual({ x: 56, y: 70 });
  });
});

describe("Stage 2.6 shared metric scale", () => {
  it("uses visible PNG bounds without enlarging the reference objects", () => {
    const geometry = comparisonGeometry();
    expect(geometry.dinosaur.width).toBe(26);
    expect(geometry.bus.width).toBe(12);
    expect(geometry.human.height).toBe(1.75);
    expect(geometry.dinosaur.height / geometry.dinosaur.width).toBeCloseTo(
      386 / 2130,
    );
    expect(geometry.bus.height / geometry.bus.width).toBeCloseTo(608 / 2120);
    expect(geometry.human.width / geometry.human.height).toBeCloseTo(123 / 708);
  });
});
