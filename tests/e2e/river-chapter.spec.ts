import { expect, test, type Page } from "./ready";
import { chapterTimeline } from "../../src/scenes/river/riverChapterTimeline";

async function enter(page: Page, hash = "river-of-armor") {
  await page.goto(`/#${hash}`, { waitUntil: "domcontentloaded" });
  const chapter = page.locator('[data-scene="04"]');
  await expect(chapter).toHaveAttribute("data-ready", "true");
  await page.waitForTimeout(500);
  return chapter;
}

async function seek(page: Page, progress: number) {
  const target = progress * chapterTimeline.legacyEnd;
  const chapter = page.locator('[data-scene="04"]');
  await expect
    .poll(async () => {
      await page.evaluate((value) => {
        const node = document.querySelector<HTMLElement>('[data-scene="04"]')!;
        scrollTo({
          top: node.offsetTop + (node.offsetHeight - innerHeight) * value,
          behavior: "instant",
        });
      }, target);
      await page.waitForTimeout(70);
      return chapter.evaluate((node, expected) => {
        const rect = node.getBoundingClientRect();
        return Math.max(
          Math.abs(-rect.top / (rect.height - innerHeight) - expected),
          Math.abs(Number(node.dataset.progress) / 100 - expected),
        );
      }, target);
    })
    .toBeLessThan(0.015);
}

test("Chapter 04 is one shorter sticky story and reverses every internal beat", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const chapter = await enter(page);
  await expect(page.locator("main > section")).toHaveCount(6);
  await expect(page.locator("main > section#river-of-armor")).toHaveCount(1);
  await expect(page.locator("main > section#river-crocodilian")).toHaveCount(0);
  await expect(page.locator('nav[aria-label="Chapters"] a')).toHaveCount(6);
  await expect(
    page.locator(
      'nav[aria-label="Chapters"] a[aria-label="Go to River of Armor"]',
    ),
  ).toHaveCount(1);
  const height = await chapter.evaluate(
    (node) => (node as HTMLElement).offsetHeight,
  );
  expect(height).toBe(5850);
  await expect(chapter.locator("[data-river-viewport]")).toHaveCSS(
    "position",
    "sticky",
  );
  await expect(chapter.locator("[class*='pin-spacer']")).toHaveCount(0);
  await expect(chapter.locator("h2")).toHaveCount(1);

  await seek(page, 0);
  await expect(
    chapter.getByRole("heading", { name: "River of Armor" }),
  ).toBeVisible();
  await seek(page, 0.3);
  await expect(
    chapter.getByRole("heading", { name: "Giants at the Water" }),
  ).toBeVisible();
  await expect(
    chapter.locator('[data-river-world] [data-river-layer="near"]'),
  ).toHaveCSS("opacity", "1");
  await seek(page, 0.5);
  await expect(
    chapter.getByRole("heading", { name: "The Silent Waters" }),
  ).toBeVisible();
  const transition = await chapter.evaluate((node) => ({
    blend: Number(node.dataset.chapterHandoff),
    river: node
      .querySelector<HTMLElement>("[data-river-viewport]")!
      .getBoundingClientRect(),
    crocodilian: node
      .querySelector<HTMLElement>("[data-scene='04-crocodilian']")!
      .getBoundingClientRect(),
  }));
  expect(transition.blend).toBeGreaterThan(0.5);
  expect(transition.blend).toBeLessThan(1);
  expect(
    Math.abs(transition.river.top - transition.crocodilian.top),
  ).toBeLessThan(2);
  expect(
    Math.abs(transition.river.left - transition.crocodilian.left),
  ).toBeLessThan(2);
  await seek(page, 0.635);
  await expect(
    chapter.locator('[data-scene="04-crocodilian"]'),
  ).toHaveAttribute("data-croc-beat", "eyes");
  const bridge = await chapter
    .locator("[data-croc-viewport]")
    .evaluate((node) =>
      Number(getComputedStyle(node).getPropertyValue("--croc-bridge-alpha")),
    );
  expect(bridge).toBeGreaterThan(0.4);
  await seek(page, 0.72);
  await expect(
    chapter.getByRole("heading", { name: "The Ancient Predator" }),
  ).toBeVisible();
  const surfaceWidth = await chapter
    .locator('[class*="surfaceFrame"]')
    .evaluate((node) => node.getBoundingClientRect().width / innerWidth);
  expect(surfaceWidth).toBeGreaterThan(0.44);
  expect(surfaceWidth).toBeLessThan(0.53);
  await seek(page, 0.93);
  await expect(
    chapter.locator('[data-scene="04-crocodilian"]'),
  ).toHaveAttribute("data-croc-shot", "jaws");
  await expect(
    chapter.getByRole("heading", { name: "Jaws of the Ancient World" }),
  ).toBeVisible();
  await seek(page, 0.635);
  await expect(
    chapter.locator('[data-scene="04-crocodilian"]'),
  ).toHaveAttribute("data-croc-shot", "surface");
  await seek(page, 0.3);
  await expect(
    chapter.getByRole("heading", { name: "Giants at the Water" }),
  ).toBeVisible();
  await seek(page, 0);
  await expect(
    chapter.getByRole("heading", { name: "River of Armor" }),
  ).toBeVisible();
});

test("legacy crocodilian hash lands inside Chapter 04 and responsive views have no seam or overflow", async ({
  page,
}) => {
  const chapter = await enter(page, "river-crocodilian");
  expect(Number(await chapter.getAttribute("data-progress"))).toBeGreaterThan(
    35,
  );
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [402, 874],
    [440, 956],
    [768, 1024],
    [1024, 768],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
  ]) {
    await page.setViewportSize({ width, height });
    for (const progress of [0.5, 0.635, 0.72, 0.93]) {
      await seek(page, progress);
      const state = await chapter.evaluate((node) => {
        const viewport = node.querySelector<HTMLElement>(
          "[data-river-viewport]",
        )!;
        const rect = viewport.getBoundingClientRect();
        return {
          top: rect.top,
          height: rect.height,
          overflow: document.documentElement.scrollWidth - innerWidth,
          headings: node.querySelectorAll("h2").length,
        };
      });
      expect(Math.abs(state.top)).toBeLessThan(2);
      // The landscape stays mounted through the reverse-scroll buffer,
      // which ends at 45% of the full chapter (not the legacy timeline).
      await expect(chapter.locator("[data-river-world]")).toHaveCount(
        progress * chapterTimeline.legacyEnd < 0.45 ? 1 : 0,
      );
      expect(state.height).toBe(height);
      expect(state.overflow).toBeLessThanOrEqual(1);
      expect(state.headings).toBe(1);
    }
  }
});

test("River loads episodes on approach and restores the moving landscape on return", async ({
  page,
}) => {
  const chapter = await enter(page);
  const scenery = chapter.locator("[data-river-world] canvas[data-scenery]");
  await expect(scenery).toBeVisible();
  await expect(
    chapter.locator("[data-croc-world], [data-split-level]"),
  ).toHaveCount(0);
  await seek(page, 0.8);
  await expect(
    chapter.locator("[data-croc-world] canvas[data-scenery]"),
  ).toBeVisible();
  await expect(chapter.locator("[data-split-level]")).toHaveCount(1);
  await seek(page, 0.1);
  await expect(scenery).toBeVisible();
  await expect(
    chapter.locator("[data-croc-world], [data-split-level]"),
  ).toHaveCount(0);
});
