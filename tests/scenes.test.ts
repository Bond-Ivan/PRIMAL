import { describe, expect, it } from "vitest";
import { chapterCount, getScene, scenes } from "../src/config/scenes";

describe("scene manifest integration", () => {
  it("registers exactly six ordered chapters with resolvable, distinct layers", () => {
    expect(chapterCount).toBe(6);
    expect(scenes.map((scene) => scene.id)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(scenes.map((scene) => scene.slug)).toEqual([
      "dawn-of-titans",
      "the-ancient-forest",
      "masters-of-the-sky",
      "river-of-armor",
      "into-the-depths",
      "the-king-of-the-cretaceous",
    ]);
    expect(scenes.map((scene) => scene.title)).toEqual([
      "Dawn of Titans",
      "The Ancient Forest",
      "Masters of the Sky",
      "River of Armor",
      "Into the Depths",
      "The King of the Cretaceous",
    ]);
    expect(scenes.map((scene) => scene.transition.nextSceneId)).toEqual([
      2,
      3,
      4,
      5,
      6,
      undefined,
    ]);
    expect(getScene(5).slug).toBe("into-the-depths");
    for (const scene of scenes) {
      expect(scene.layers[0].plane).toBe("background");
      expect(new Set(scene.layers.map((layer) => layer.id)).size).toBe(
        scene.layers.length,
      );
      expect(
        scene.layers.every(
          (layer) =>
            layer.src.startsWith("/source-library/assets/") ||
            layer.src.startsWith("/scene-01/") ||
            layer.src.startsWith("/scene-02/") ||
            layer.src.startsWith("/assets-optimized/scene-03/"),
        ),
      ).toBe(true);
    }
    expect(scenes[0].layers).toHaveLength(11);
    expect(scenes[0].layers.some((layer) => layer.id === "vignette")).toBe(
      false,
    );
    expect(
      scenes[0].layers.filter((layer) => layer.src.startsWith("/scene-01/")),
    ).toHaveLength(6);
    expect(
      scenes[0].layers.find((layer) => layer.id === "sauropod-hero")?.motion
        .pointerX,
    ).toBe(scenes[0].layers[0].motion.pointerX);
    expect(
      scenes[0].layers.some((layer) =>
        [
          "riverbank",
          "midground-forest",
          "mountain-ridge",
          "ground-fog",
          "mid-fog",
        ].includes(layer.id),
      ),
    ).toBe(false);
    expect(
      scenes
        .slice(3)
        .every((scene) =>
          scene.layers.every((layer) =>
            layer.src.startsWith("/source-library/assets/"),
          ),
        ),
    ).toBe(true);
    expect(scenes[1].layers[0].src).toBe(
      "/scene-02/s02-forest-entrance-base.png",
    );
    expect(scenes[2].layers).toHaveLength(8);
    expect(scenes[2].layers[0].src).toBe(
      "/assets-optimized/scene-03/s03-sky-base.webp",
    );
  });
});
