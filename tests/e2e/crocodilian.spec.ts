import { expect, test, type Page } from "@playwright/test";
import { chapterTimeline } from "../../src/scenes/river/riverChapterTimeline";
import { crocodilianAnchors } from "../../src/scenes/river/crocodilianMotion";

async function enter(page: Page) {
  await page.goto("/#river-crocodilian", { waitUntil: "domcontentloaded" });
  const scene = page.locator('[data-scene="04-crocodilian"]');
  await expect(scene).toHaveAttribute("data-ready", "true");
  await page.waitForTimeout(500); // Let direct-hash restoration settle.
  return scene;
}

async function seek(page: Page, progress: number) {
  const chapterTarget =
    chapterTimeline.crocodilianStart +
    chapterTimeline.crocodilianSpan * progress;
  const chapterProgress = chapterTarget * chapterTimeline.legacyEnd;
  await expect
    .poll(async () => {
      await page.evaluate((value) => {
        const scene = document.querySelector<HTMLElement>('[data-scene="04"]')!;
        scrollTo({
          top: scene.offsetTop + (scene.offsetHeight - innerHeight) * value,
          behavior: "instant",
        });
      }, chapterProgress);
      await page.waitForTimeout(70);
      return Math.abs(
        Number(
          await page
            .locator('[data-scene="04-crocodilian"]')
            .getAttribute("data-progress"),
        ) /
          100 -
          progress,
      );
    })
    .toBeLessThan(0.015);
}

test("eyes emerge before the head and the jaws arrive as a distinct reversible shot", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  const canvas = scene.locator("[data-river-water]");
  await seek(page, 0);
  await expect(scene).toHaveAttribute("data-croc-reveal", "0.000");
  await expect(scene).toHaveAttribute("data-croc-shot", "surface");
  await expect(
    scene.locator("[data-river-layer='near'] img").first(),
  ).toHaveCSS("mask-image", /radial-gradient/);
  await expect(canvas).toHaveAttribute("data-water-state", "ready");
  const proxyMask = scene.locator(
    '[data-river-layer="base"] img[data-river-mask="river-surface-mask"]',
  );
  await expect(proxyMask).toHaveJSProperty("naturalWidth", 1672);
  const maskCoverage = await proxyMask.evaluate((image) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1672;
    canvas.height = 941;
    const context = canvas.getContext("2d")!;
    context.drawImage(image as HTMLImageElement, 0, 0);
    return [
      context.getImageData(836, 650, 1, 1).data[0],
      context.getImageData(836, 850, 1, 1).data[0],
      context.getImageData(100, 550, 1, 1).data[0],
    ];
  });
  expect(maskCoverage[0]).toBeGreaterThan(245); // Open water.
  expect(maskCoverage[1]).toBeLessThan(16); // Dry foreground rock.
  expect(maskCoverage[2]).toBeLessThan(16); // Left bank.
  await seek(page, 0.22);
  await expect(scene).toHaveAttribute("data-croc-beat", "eyes");
  const early = await scene.evaluate((node) => {
    const viewport = node.querySelector<HTMLElement>("[data-croc-viewport]")!;
    const style = getComputedStyle(viewport);
    return {
      eye: Number(style.getPropertyValue("--croc-eye-alpha")),
      full: Number(style.getPropertyValue("--croc-full-alpha")),
      lift: style.getPropertyValue("--croc-lift"),
    };
  });
  expect(early.eye).toBeGreaterThan(0);
  expect(early.full).toBe(0);
  expect(parseFloat(early.lift)).toBeGreaterThan(0);
  await seek(page, 0.55);
  await expect(scene).toHaveAttribute("data-croc-beat", "predator");
  expect(Number(await scene.getAttribute("data-croc-reveal"))).toBeGreaterThan(
    0.98,
  );
  await expect(
    page.getByRole("heading", { name: "The Ancient Predator" }),
  ).toBeVisible();
  await seek(page, 0.95);
  await expect(scene).toHaveAttribute("data-croc-shot", "jaws");
  await expect(scene.locator("[data-river-layer='near']")).toHaveCSS(
    "visibility",
    "hidden",
  );
  await expect(scene.locator("[data-river-layer='far']")).toHaveCSS(
    "visibility",
    "visible",
  );
  await expect(
    page.getByRole("heading", { name: "Jaws of the Ancient World" }),
  ).toBeVisible();
  await seek(page, 0.55);
  await expect(scene).toHaveAttribute("data-croc-shot", "surface");
  await seek(page, 0);
  await expect(scene).toHaveAttribute("data-croc-reveal", "0.000");
});

test("waterline and ripples follow the same camera at pointer extremes and sizes", async ({
  page,
}) => {
  const scene = await enter(page);
  for (const [width, height] of [
    [1440, 900],
    [1721, 961],
    [768, 1024],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await seek(page, 0.55);
    const canvas = scene.locator("[data-river-water]");
    await expect(canvas).toHaveAttribute("data-water-state", "ready");
    for (const [x, y] of [
      [width * 0.08, height * 0.3],
      [width * 0.92, height * 0.8],
    ]) {
      await page.mouse.move(x, y);
      await page.waitForTimeout(180);
      const state = await scene.evaluate((node, eyeX) => {
        const canvas =
          node.querySelector<HTMLCanvasElement>("[data-river-water]")!;
        const image = node.querySelector<HTMLImageElement>(
          '[data-river-layer="near"] img:not([data-river-mask])',
        )!;
        const frame = image.parentElement!;
        const a = image.getBoundingClientRect();
        const f = frame.getBoundingClientRect();
        const c = canvas.getBoundingClientRect();
        const [x, y] = canvas.dataset.rippleNear!.split(",").map(Number);
        return {
          xError: Math.abs(
            a.left +
              (a.width * eyeX) / 1672 -
              (c.left + (x / canvas.clientWidth) * c.width),
          ),
          yError: Math.abs(
            f.top +
              f.height * 0.78 -
              (c.top + (y / canvas.clientHeight) * c.height),
          ),
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      }, crocodilianAnchors.leftEye.x);
      expect(state.xError).toBeLessThan(2);
      expect(state.yError).toBeLessThan(2);
      expect(state.overflow).toBeLessThanOrEqual(1);
    }
  }
  await seek(page, 0.95);
  await expect(scene.locator("[data-river-water]")).toHaveAttribute(
    "data-water-state",
    "ready",
  );
});

test("wide shots keep the snout clear of the header and title", async ({
  page,
}) => {
  const scene = await enter(page);
  for (const [width, height] of [
    [1024, 768],
    [1721, 961],
    [2560, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    for (const progress of [0.55, 0.79]) {
      await seek(page, progress);
      const surface = await scene
        .locator('[class*="surfaceFrame"]')
        .evaluate((node) => node.getBoundingClientRect().width);
      expect(surface).toBeLessThan(width * 0.58);
      expect(surface).toBeLessThan(height);
    }
    await seek(page, 0.93);
    const jaws = await scene
      .locator('[class*="jawsFrame"]')
      .evaluate((node) => node.getBoundingClientRect().toJSON());
    const header = await page.locator("header").first().boundingBox();
    const title = await page.locator('[data-scene="04"] h2').boundingBox();
    expect(jaws.top).toBeGreaterThan(header!.y + header!.height);
    expect(jaws.left + jaws.width * 0.9).toBeLessThan(title!.x);
    expect(jaws.left).toBeLessThanOrEqual(0);
  }
});

test("the transition splash happens once per forward crossing and never loops at rest", async ({
  page,
}) => {
  const scene = await enter(page);
  await seek(page, 0.65);
  await seek(page, 0.86);
  await expect(scene).toHaveAttribute("data-croc-burst-count", "1");
  await page.waitForTimeout(1700);
  await expect(scene).toHaveAttribute("data-croc-burst-count", "1");
  await seek(page, 0.65);
  await expect(scene.locator("[data-river-layer='near']")).toHaveCSS(
    "visibility",
    "visible",
  );
  await seek(page, 0.86);
  await expect(scene).toHaveAttribute("data-croc-burst-count", "2");
});

test("static, Light and no-WebGL paths retain the animal and chapter route", async ({
  browser,
}) => {
  for (const mode of ["off", "reduced", "light", "fallback"] as const) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: mode === "reduced" ? "reduce" : "no-preference",
    });
    await context.addInitScript((value) => {
      localStorage.setItem(
        "primal-preferences",
        JSON.stringify({
          motionEnabled: value !== "off",
          quality: value === "light" ? "light" : "full",
        }),
      );
      if (value === "fallback") {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (
          this: HTMLCanvasElement,
          ...args: Parameters<HTMLCanvasElement["getContext"]>
        ) {
          if (args[0] === "webgl" || args[0] === "webgl2") return null;
          return original.apply(this, args);
        } as typeof original;
      }
    }, mode);
    const page = await context.newPage();
    const scene = await enter(page);
    await seek(page, 0.55);
    await expect(
      scene.locator("[data-river-layer='near'] img").first(),
    ).toHaveJSProperty("naturalWidth", 1152);
    await seek(page, 0.95);
    await expect(
      scene.locator("[data-river-layer='far'] img").first(),
    ).toHaveJSProperty("naturalWidth", 1152);
    await expect(scene).toHaveAttribute("data-croc-shot", "jaws");
    const canvas = scene.locator("[data-river-water]");
    if (mode === "light") {
      await expect(canvas).toHaveAttribute("data-water-state", "ready");
      const resolution = (await canvas.getAttribute("data-water-resolution"))!;
      expect(Number(resolution.split("x")[0])).toBeLessThan(390);
    } else await expect(canvas).toHaveCSS("opacity", "0");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
    await context.close();
  }
});
