import { expect, test, type Page } from "./ready";
import {
  fieldNotes,
  forestNotes,
  skyNotes,
  riverNotes,
  oceanNotes,
  kingNotes,
} from "../../src/scenes/dawn/exploration/content";

const chapters = [
  {
    id: "dawn-of-titans",
    marker: "data-hotspot",
    expected: fieldNotes.map((note) => note.id),
    positions: [0.65],
  },
  {
    id: "the-ancient-forest",
    marker: "data-hotspot",
    expected: forestNotes.map((note) => note.id),
    positions: [0.52, 0.74],
  },
  {
    id: "masters-of-the-sky",
    marker: "data-sky-hotspot",
    expected: skyNotes
      .filter((note) => note.id !== "s03-wingspan")
      .map((note) => note.id),
    positions: [0.55, 0.85],
  },
  {
    id: "river-of-armor",
    marker: "data-river-hotspot",
    expected: riverNotes
      .filter(
        (note) =>
          !["s04-triceratops-scale", "s04-crocodilian-scale"].includes(note.id),
      )
      .map((note) => note.id),
    positions: [0.24, 0.53, 0.63, 0.75, 0.96],
  },
  {
    id: "into-the-depths",
    marker: "data-ocean-hotspot",
    expected: oceanNotes
      .filter((note) => note.id !== "s05-scale")
      .map((note) => note.id),
    positions: [0.13, 0.9],
  },
  {
    id: "the-king-of-the-cretaceous",
    marker: "data-king-hotspot",
    expected: kingNotes
      .filter((note) => note.id !== "s06-world")
      .map((note) => note.id),
    positions: [0.5, 0.94],
  },
] as const;

async function seek(page: Page, id: string, progress: number) {
  for (let attempt = 0; attempt < 3; attempt++) {
    await page.evaluate(
      ({ id, progress }) => {
        const section = document.getElementById(id)!;
        scrollTo({
          top:
            section.offsetTop + (section.offsetHeight - innerHeight) * progress,
          behavior: "instant",
        });
      },
      { id, progress },
    );
    await page.waitForTimeout(180);
    const delta = await page.evaluate(
      ({ id, progress }) => {
        const section = document.getElementById(id)!;
        return Math.abs(
          scrollY -
            section.offsetTop -
            (section.offsetHeight - innerHeight) * progress,
        );
      },
      { id, progress },
    );
    if (delta < 4) return;
  }
  throw new Error(`Could not reach ${id} at ${progress}`);
}

const phaseMarkers: Record<string, Record<string, string>> = {
  "dawn-of-titans": { "0.65": "s01-neck" },
  "the-ancient-forest": {
    "0.52": "forest-dryosaurus-speed",
    "0.74": "forest-jurassic-flora",
  },
  "masters-of-the-sky": { "0.55": "s03-flight" },
  "river-of-armor": {
    "0.24": "s04-horns",
    "0.53": "s04-armor",
    "0.63": "s04-teeth",
    "0.75": "s04-ecosystem",
    "0.96": "s04-ancient-fish",
  },
  "into-the-depths": { "0.13": "s05-ocean", "0.9": "s05-jaws" },
  "the-king-of-the-cretaceous": { "0.5": "s06-skull", "0.94": "s06-tail" },
};

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 320, height: 700 },
]) {
  test(`every hotspot can be opened and saved at ${viewport.width}px`, async ({
    page,
  }) => {
    test.setTimeout(300_000);
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    for (const chapter of chapters) {
      const scene = page.locator(`#${chapter.id}`);
      if (
        chapter.id === "into-the-depths" ||
        chapter.id === "the-king-of-the-cretaceous"
      ) {
        await seek(page, chapter.id, chapter.positions[0]);
        await expect(scene).toHaveAttribute("data-ready", "true", {
          timeout: 30_000,
        });
      }
      const opened = new Set<string>();
      const blocked = new Set<string>();
      for (const position of chapter.positions) {
        await seek(page, chapter.id, position);
        await expect(scene).toBeVisible();
        const phaseMarker = phaseMarkers[chapter.id]?.[String(position)];
        if (phaseMarker) {
          const anchor = scene.locator(`[${chapter.marker}="${phaseMarker}"]`);
          await expect(anchor).toBeVisible({ timeout: 10_000 });
          await expect.poll(() => anchor.evaluate((button) => {
            const rect = button.getBoundingClientRect();
            return document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)?.closest("button") === button;
          }), { timeout: 10_000 }).toBe(true);
        }
        const markers = await scene.locator(`[${chapter.marker}]`).evaluateAll(
          (buttons, attribute) =>
            buttons.map((button) => {
              const node = button as HTMLButtonElement;
              const id = node.getAttribute(attribute)!;
              const rect = node.getBoundingClientRect();
              const x = rect.left + rect.width / 2;
              const y = rect.top + rect.height / 2;
              const visible =
                !node.hidden &&
                !node.disabled &&
                rect.width >= 30 &&
                rect.height >= 30;
              const onScreen =
                rect.left >= 0 &&
                rect.right <= innerWidth &&
                rect.top >= 0 &&
                rect.bottom <= innerHeight;
              const hit =
                document.elementFromPoint(x, y)?.closest("button") === node;
              return { id, visible, onScreen, hit };
            }),
          chapter.marker,
        );
        for (const marker of markers) {
          if (!marker.visible) continue;
          if (!marker.onScreen || !marker.hit) {
            blocked.add(marker.id);
            continue;
          }
          if (opened.has(marker.id)) continue;
          await seek(page, chapter.id, position);
          const button = scene.locator(`[${chapter.marker}="${marker.id}"]`);
          await expect(button).toBeVisible();
          let box = await button.boundingBox();
          expect(box).not.toBeNull();
          await page.mouse.move(
            box!.x + box!.width / 2,
            box!.y + box!.height / 2,
          );
          await page.waitForTimeout(60);
          box = await button.boundingBox();
          expect(box).not.toBeNull();
          await page.mouse.click(
            box!.x + box!.width / 2,
            box!.y + box!.height / 2,
          );
          await expect(page.locator('[data-panel="note"]')).toHaveAttribute(
            "data-note-id",
            marker.id,
          );
          await expect
            .poll(() =>
              page.evaluate((id) => {
                const progress = JSON.parse(
                  localStorage.getItem("primal.discovery.v1") || "null",
                );
                return progress?.discoveredNoteIds?.includes(id) ?? false;
              }, marker.id),
            )
            .toBe(true);
          opened.add(marker.id);
          await page.keyboard.press("Escape");
          await expect(page.locator("[data-museum-dialog]")).toHaveCount(0);
          await page.evaluate(
            () =>
              new Promise<void>((resolve) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => resolve()),
                ),
              ),
          );
        }
      }
      expect(
        [...blocked],
        `${viewport.width}px ${chapter.id}: visible markers must be tappable`,
      ).toEqual([]);
      expect(
        [...opened].sort(),
        `${viewport.width}px ${chapter.id}: every note must open`,
      ).toEqual([...chapter.expected].sort());
    }
    const saved = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("primal.discovery.v1") || "null"),
    );
    const markerIds = chapters.flatMap((chapter) => chapter.expected);
    expect(saved.discoveredNoteIds).toEqual(expect.arrayContaining(markerIds));
    await page.reload({ waitUntil: "domcontentloaded" });
    const restored = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("primal.discovery.v1") || "null"),
    );
    expect(restored.discoveredNoteIds).toEqual(
      expect.arrayContaining(markerIds),
    );
  });
}
