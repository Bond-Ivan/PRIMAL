import { describe, expect, it } from "vitest";
import {
  kingNotes,
  noteIds,
  educationalChapterIds,
} from "../src/scenes/dawn/exploration/content";
import { noteArtwork } from "../src/scenes/dawn/exploration/assets";
import { parseProgress } from "../src/scenes/dawn/exploration/progress";
import { kingAnchors } from "../src/scenes/king/KingHotspots";
import {
  kingReferenceHumanMetres,
  kingReferenceLengthMetres,
  kingVisibleBounds,
} from "../src/scenes/king/KingScaleComparison";

describe("Chapter 06 museum registry", () => {
  it("retains previous chapters while registering eight distinct sourced discoveries", () => {
    expect(kingNotes).toHaveLength(8);
    expect(new Set(noteIds).size).toBe(noteIds.length);
    expect(educationalChapterIds).toEqual([1, 2, 3, 4, 5, 6]);
    for (const note of kingNotes) {
      expect(note.chapter).toBe(6);
      expect(note.sources.length).toBeGreaterThan(0);
      expect(noteArtwork[note.id].full).toContain("/scene-06/notes/");
    }
    expect(
      new Set(kingNotes.map((note) => noteArtwork[note.id].full)).size,
    ).toBe(8);
    expect(kingAnchors.map((anchor) => anchor.id)).toEqual(
      kingNotes.slice(0, 7).map((note) => note.id),
    );
  });

  it("preserves earlier saved notes and deduplicates a new discovery", () => {
    expect(
      parseProgress({
        version: 1,
        discoveredNoteIds: ["s01-neck", "s05-jaws", "s06-skull", "s06-skull"],
        exploredChapterIds: [1, 5, 6, 6],
      }),
    ).toEqual({
      version: 1,
      discoveredNoteIds: ["s01-neck", "s05-jaws", "s06-skull"],
      exploredChapterIds: [1, 5, 6],
    });
  });

  it("maps the visible profile to twelve metres at the same scale as the human", () => {
    const [left, , right] = kingVisibleBounds;
    const pixelsPerMetre = (right - left) / kingReferenceLengthMetres;
    expect((right - left) / pixelsPerMetre).toBe(12);
    expect(kingReferenceHumanMetres * pixelsPerMetre).toBeCloseTo(275.33, 1);
  });
});
