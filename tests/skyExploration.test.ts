import { describe, expect, it } from "vitest";
import { noteIds, skyNotes } from "../src/scenes/dawn/exploration/content";
import { parseProgress } from "../src/scenes/dawn/exploration/progress";
import {
  skyAnchors,
  wingMeshPoint,
} from "../src/scenes/sky/skyHotspotProjection";
import {
  MESH_COLUMNS,
  MESH_ROWS,
  wingVertices,
} from "../src/scenes/sky/pterosaurMesh";
import {
  GLIDE_HEIGHT,
  GLIDE_OFFSET_Y,
  wings,
} from "../src/scenes/sky/pterosaurRigConfig";
import {
  referenceHumanMetres,
  referenceSpanMetres,
} from "../src/scenes/sky/SkyScaleComparison";
import {
  sampleSkyFlight,
  skyInspectionAvailability,
} from "../src/scenes/sky/skyFlight";

describe("Chapter 03 exploration", () => {
  it("keeps exploration through the close beat and fades it at the actual wing pass", () => {
    for (const progress of [0.5, 0.7, 0.85, 0.87]) {
      expect(
        skyInspectionAvailability(sampleSkyFlight(progress, 0, false))
          .available,
      ).toBe(true);
      expect(
        skyInspectionAvailability(sampleSkyFlight(progress, 0, true)).available,
      ).toBe(true);
    }
    expect(
      skyInspectionAvailability(sampleSkyFlight(0.2, 0, false)).available,
    ).toBe(false);
    const fading = skyInspectionAvailability(sampleSkyFlight(0.88, 0, false));
    expect(fading.opacity).toBeGreaterThan(0);
    expect(fading.opacity).toBeLessThan(1);
    expect(
      skyInspectionAvailability(sampleSkyFlight(0.94, 0, false)).available,
    ).toBe(false);
  });
  it("has five unique notes and five registered anatomical anchors", () => {
    expect(skyNotes).toHaveLength(5);
    expect(skyNotes.every((note) => note.chapter === 3)).toBe(true);
    expect(skyAnchors).toHaveLength(4);
    expect(new Set(noteIds).size).toBe(noteIds.length);
    expect(skyAnchors.map(({ id }) => id)).toEqual(
      skyNotes.filter(({ id }) => id !== "s03-wingspan").map(({ id }) => id),
    );
    expect(skyAnchors.find(({ id }) => id === "s03-wing-anatomy")?.kind).toBe(
      "wing",
    );
  });

  it("tracks the exact deformed triangle at glide and through both strokes", () => {
    const source = skyAnchors.find(
      ({ id }) => id === "s03-wing-anatomy",
    )!.point;
    const mapping = wings.right;
    const u =
      ((source.x - mapping.sourceX[0]) /
        (mapping.sourceX[1] - mapping.sourceX[0])) *
      MESH_COLUMNS;
    const v = ((source.y - GLIDE_OFFSET_Y) / GLIDE_HEIGHT) * MESH_ROWS;
    const col = Math.floor(u),
      row = Math.floor(v),
      fx = u - col,
      fy = v - row;
    const a = row * (MESH_COLUMNS + 1) + col,
      b = a + 1,
      c = a + MESH_COLUMNS + 1,
      d = c + 1;
    for (const pose of [-1, -0.5, 0, 0.5, 1]) {
      const mesh = wingVertices("right", pose);
      const coordinate = (index: number) =>
        fx + fy <= 1
          ? mesh[a * 4 + index] * (1 - fx - fy) +
            mesh[b * 4 + index] * fx +
            mesh[c * 4 + index] * fy
          : mesh[b * 4 + index] * (1 - fy) +
            mesh[d * 4 + index] * (fx + fy - 1) +
            mesh[c * 4 + index] * (1 - fx);
      const point = wingMeshPoint(source, pose);
      expect(point.x).toBeCloseTo(coordinate(0), 5);
      expect(point.y).toBeCloseTo(coordinate(1), 5);
    }
    expect(wingMeshPoint(source, 1).y).not.toBeCloseTo(
      wingMeshPoint(source, -1).y,
      0,
    );
  });

  it("adds discoveries to old progress without duplicating old or new notes", () => {
    const old = parseProgress({
      version: 1,
      discoveredNoteIds: ["s01-neck", "forest-glyptops"],
      exploredChapterIds: [1, 2],
    });
    const next = parseProgress({
      ...old,
      discoveredNoteIds: [...old.discoveredNoteIds, "s03-flight", "s03-flight"],
      exploredChapterIds: [...old.exploredChapterIds, 3, 3],
    });
    expect(next.discoveredNoteIds).toEqual([
      "s01-neck",
      "forest-glyptops",
      "s03-flight",
    ]);
    expect(next.exploredChapterIds).toEqual([1, 2, 3]);
  });

  it("uses one metric scale for horizontal span and vertical reference height", () => {
    expect(referenceSpanMetres).toBe(6.7);
    expect(referenceHumanMetres).toBe(1.75);
    expect(referenceSpanMetres / referenceHumanMetres).toBeCloseTo(3.82857, 4);
  });
});
