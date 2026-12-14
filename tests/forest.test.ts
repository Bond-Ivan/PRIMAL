import { describe, expect, it } from "vitest";
import {
  forestBoundaries,
  forestPhaseAt,
  forestPhases,
} from "../src/scenes/forest/config";
import { forestNotes } from "../src/scenes/dawn/exploration/content";
import { parseProgress } from "../src/scenes/dawn/exploration/progress";

describe("The Ancient Forest configuration", () => {
  it("maps a reversible route through the three retained panoramas", () => {
    expect(forestPhases).toHaveLength(3);
    expect(new Set(forestPhases.map((phase) => phase.panorama)).size).toBe(3);
    expect(forestBoundaries).toEqual([0.31, 0.69]);
    for (let p = 0; p <= 1; p += 0.05) {
      expect(forestPhaseAt(p)).toBeGreaterThanOrEqual(1);
      expect(forestPhaseAt(p)).toBeLessThanOrEqual(3);
    }
    expect([0.1, 0.5, 0.95].map(forestPhaseAt)).toEqual([1, 2, 3]);
    expect([0.95, 0.5, 0.1].map(forestPhaseAt)).toEqual([3, 2, 1]);
  });
  it("keeps five sourced notes and preserves old discoveries", () => {
    expect(forestNotes).toHaveLength(5);
    expect(new Set(forestNotes.map((note) => note.id)).size).toBe(5);
    expect(forestNotes.every((note) => note.sources.length > 0)).toBe(true);
    expect(
      parseProgress({
        version: 1,
        discoveredNoteIds: ["s01-neck", "forest-glyptops", "forest-glyptops"],
        exploredChapterIds: [1, 2],
      }),
    ).toEqual({
      version: 1,
      discoveredNoteIds: ["s01-neck", "forest-glyptops"],
      exploredChapterIds: [1, 2],
    });
  });
});
