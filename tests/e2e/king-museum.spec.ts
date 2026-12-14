import { expect, test, type Page } from "./ready";

async function enter(page: Page, progress = 0.94) {
  await page.goto("/#the-king-of-the-cretaceous", {
    waitUntil: "domcontentloaded",
  });
  const scene = page.locator('[data-scene="06"]');
  await expect(scene).toHaveAttribute("data-ready", "true", { timeout: 30000 });
  await page.evaluate((value) => {
    const section = document.querySelector<HTMLElement>('[data-scene="06"]')!;
    scrollTo({
      top: section.offsetTop + (section.offsetHeight - innerHeight) * value,
      behavior: "instant",
    });
  }, progress);
  await expect
    .poll(async () => Number(await scene.getAttribute("data-king-progress")))
    .toBeGreaterThan(progress * 100 - 0.3);
  return scene;
}

test("Chapter 06 markers lead to eight matching notes and persistent journal progress", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  const marker = scene.locator('[data-king-hotspot="s06-skull"]');
  await expect(marker).toBeVisible();
  let box = await marker.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.waitForTimeout(120);
  box = await marker.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
  const note = page.locator('[data-panel="note"]');
  for (const [index, name] of [
    "skull",
    "teeth",
    "vision",
    "forelimbs",
    "hindlimbs",
    "tail",
    "skin",
    "world",
  ].entries()) {
    await expect(note).toHaveAttribute("data-note-id", `s06-${name}`);
    const artwork = note.locator("figure img");
    await expect(artwork).toHaveAttribute(
      "src",
      new RegExp(`/notes/${name}\\.webp$`),
    );
    await expect
      .poll(() =>
        artwork.evaluate((image) => (image as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
    if (index < 7) await page.getByRole("button", { name: "Next" }).click();
  }
  await page.getByRole("button", { name: "Previous" }).click();
  await expect(note).toHaveAttribute("data-note-id", "s06-skin");
  const cameraY = await page.evaluate(() => scrollY);
  const body = page.locator("[data-dialog-body]");
  await body.hover();
  await page.mouse.wheel(0, 900);
  await expect
    .poll(() => body.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(0);
  expect(await page.evaluate(() => scrollY)).toBe(cameraY);
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-museum-dialog]")).toHaveCount(0);
  expect(await page.evaluate(() => scrollY)).toBe(cameraY);
  await expect(marker).toBeFocused();
  await scene.getByRole("button", { name: "Expedition Journal" }).click();
  await expect(
    page.getByRole("progressbar", { name: "Chapter discoveries" }),
  ).toHaveAttribute("aria-valuenow", "8");
  const progress = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("primal.discovery.v1") || "null"),
  );
  expect(
    progress.discoveredNoteIds.filter((id: string) => id.startsWith("s06-")),
  ).toHaveLength(8);
  expect(progress.exploredChapterIds).toContain(6);
  await page.reload({ waitUntil: "domcontentloaded" });
  const restored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("primal.discovery.v1") || "null"),
  );
  expect(
    restored.discoveredNoteIds.filter((id: string) => id.startsWith("s06-")),
  ).toHaveLength(8);
});

test("markers follow pointer parallax and vanish at both covered shot changes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page, 0.5);
  await expect(scene.locator('[data-king-hotspot="s06-vision"]')).toBeVisible();
  await expect(scene.locator('[data-king-hotspot="s06-tail"]')).toBeHidden();
  await page.evaluate(() => {
    const section = document.querySelector<HTMLElement>('[data-scene="06"]')!;
    scrollTo({
      top: section.offsetTop + (section.offsetHeight - innerHeight) * 0.67,
      behavior: "instant",
    });
  });
  await expect(scene.locator("[data-king-hotspots]")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  await page.evaluate(() => {
    const section = document.querySelector<HTMLElement>('[data-scene="06"]')!;
    scrollTo({
      top: section.offsetTop + (section.offsetHeight - innerHeight) * 0.94,
      behavior: "instant",
    });
  });
  const tail = scene.locator('[data-king-hotspot="s06-tail"]');
  await expect(tail).toBeVisible();
  await page.mouse.move(60, 450);
  await expect
    .poll(async () => Number(await scene.getAttribute("data-king-pointer-x")))
    .toBeLessThan(-0.75);
  const left = Number(await tail.getAttribute("data-anchor-x"));
  await page.mouse.move(1380, 450);
  await expect
    .poll(async () => Number(await scene.getAttribute("data-king-pointer-x")))
    .toBeGreaterThan(0.75);
  const right = Number(await tail.getAttribute("data-anchor-x"));
  expect(Math.abs(right - left)).toBeGreaterThan(2);
  expect(await tail.isEnabled()).toBe(true);
});

test("Chapter 06 scale and responsive museum remain usable", async ({
  page,
}) => {
  for (const [width, height] of [
    [1920, 1080],
    [1600, 900],
    [1440, 900],
    [1280, 720],
    [1024, 768],
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    const scene = await enter(page);
    await expect(scene.locator("[data-king-museum-actions]")).toHaveAttribute(
      "aria-hidden",
      "false",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    await scene.getByRole("button", { name: "Compare Scale" }).click();
    const profile = page.locator("[data-king-profile]");
    const human = page.locator("[data-king-human]");
    await expect(profile).toBeVisible();
    const animalWidth = Number(await profile.getAttribute("width"));
    const humanHeight = Number(await human.getAttribute("height"));
    expect(animalWidth).toBeCloseTo((2074 / 1888) * 12, 3);
    expect(humanHeight).toBe(1.75);
    await page.locator("[data-dialog-close]").click();
    await expect(page.locator("[data-museum-dialog]")).toHaveCount(0);
  }
});
