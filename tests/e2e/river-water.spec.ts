import { expect, test, type Page } from "./ready";
import { chapterTimeline } from "../../src/scenes/river/riverChapterTimeline";

async function enter(page: Page) {
  await page.goto("/#river-of-armor", { waitUntil: "domcontentloaded" });
  const scene = page.locator('[data-scene="04"]');
  await expect(scene).toHaveAttribute("data-ready", "true");
  await page.waitForTimeout(500); // Let direct-hash restoration finish.
  return scene;
}

async function seek(page: Page, progress: number) {
  const chapterTarget =
    progress * chapterTimeline.riverLocalEnd * chapterTimeline.legacyEnd;
  await expect
    .poll(async () => {
      await page.evaluate((value) => {
        const scene = document.querySelector<HTMLElement>('[data-scene="04"]')!;
        window.scrollTo({
          top: scene.offsetTop + (scene.offsetHeight - innerHeight) * value,
          behavior: "instant",
        });
      }, chapterTarget);
      await page.waitForTimeout(70);
      return Number(
        await page.locator('[data-scene="04"]').getAttribute("data-progress"),
      );
    })
    .toBeGreaterThan(chapterTarget * 100 - 1.5);
}

async function difference(page: Page, first: Buffer, second: Buffer) {
  return page.evaluate(
    async ([a, b]) => {
      const pixels = await Promise.all(
        [a, b].map(async (base64) => {
          const image = new Image();
          image.src = `data:image/png;base64,${base64}`;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = image.width;
          canvas.height = image.height;
          const context = canvas.getContext("2d")!;
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      let total = 0;
      let count = 0;
      for (let index = 0; index < pixels[0].length; index += 12) {
        for (let channel = 0; channel < 3; channel++) {
          total += Math.abs(
            pixels[0][index + channel] - pixels[1][index + channel],
          );
          count++;
        }
      }
      return total / count;
    },
    [first.toString("base64"), second.toString("base64")],
  );
}

test("masked river texture moves at rest while anatomy and dry ground stay stable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  await seek(page, 0.56);
  await expect(scene).toHaveAttribute("data-chapter-copy", "giants");
  // React updates the copy after seeking, so freeze the camera afterwards.
  await scene.evaluate((node) =>
    node.setAttribute("data-river-freeze-camera", ""),
  );
  await page.waitForTimeout(250);
  const canvas = scene.locator("[data-river-world] [data-river-main-water]");
  await expect(canvas).toHaveAttribute("data-water-state", "ready");
  await expect(canvas).toHaveAttribute("data-water-renderer", "webgl");
  await expect(canvas).toHaveAttribute("data-water-texture-count", "6");
  const progress = Number(await scene.getAttribute("data-progress"));
  const timeBefore = Number(await canvas.getAttribute("data-water-time"));
  const regions = {
    river: { x: 470, y: 530, width: 500, height: 230 },
    animal: { x: 970, y: 280, width: 240, height: 160 },
    // The top forest has intentionally moving sunlight. This foreground rock
    // is rigid and remains outside the museum controls and animated water.
    dry: { x: 55, y: 815, width: 135, height: 45 },
  } as const;
  const before = {
    river: await page.screenshot({ clip: regions.river }),
    animal: await page.screenshot({ clip: regions.animal }),
    dry: await page.screenshot({ clip: regions.dry }),
  };
  await page.waitForTimeout(2600);
  const after = {
    river: await page.screenshot({ clip: regions.river }),
    animal: await page.screenshot({ clip: regions.animal }),
    dry: await page.screenshot({ clip: regions.dry }),
  };
  const waterChange = await difference(page, before.river, after.river);
  const animalChange = await difference(page, before.animal, after.animal);
  const dryChange = await difference(page, before.dry, after.dry);
  expect(waterChange).toBeGreaterThan(0.7);
  expect(waterChange).toBeGreaterThan(dryChange * 1.5);
  expect(animalChange).toBeLessThan(0.3);
  expect(Number(await canvas.getAttribute("data-water-time"))).toBeGreaterThan(
    timeBefore + 2,
  );
  expect(
    Math.abs(Number(await scene.getAttribute("data-progress")) - progress),
  ).toBeLessThan(0.5);
});

test("the farther water patch never paints over the near animal on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const scene = await enter(page);
  await seek(page, 0.56);
  await expect(scene).toHaveAttribute("data-chapter-copy", "giants");
  await scene.evaluate((node) =>
    node.setAttribute("data-river-freeze-camera", ""),
  );
  const canvas = scene.locator("[data-river-world] [data-river-main-water]");
  await expect(canvas).toHaveAttribute("data-water-state", "ready");
  await page.waitForTimeout(250);
  const face = { x: 200, y: 460, width: 100, height: 60 };
  const animated = await page.screenshot({ clip: face });
  await scene.evaluate((node) =>
    node.setAttribute("data-river-running", "false"),
  );
  await expect(canvas).toHaveCSS("opacity", "0");
  const staticFace = await page.screenshot({ clip: face });
  expect(await difference(page, animated, staticFace)).toBeLessThan(0.8);
});

test("mobile water compositor does not introduce bright cyan pixels", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const scene = await enter(page);
  await scene.evaluate((node) =>
    node.setAttribute("data-river-freeze-camera", ""),
  );
  await seek(page, 0.56);
  await expect(
    scene.locator("[data-river-world] [data-river-main-water]"),
  ).toHaveAttribute("data-water-state", "ready");
  for (let sample = 0; sample < 3; sample++) {
    const screenshot = await page.screenshot();
    const brightCyan = await page.evaluate(async (base64) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d")!;
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 390, 390, 454).data;
      let count = 0;
      for (let index = 0; index < pixels.length; index += 4) {
        const red = pixels[index];
        const green = pixels[index + 1];
        const blue = pixels[index + 2];
        if (green > red + 50 && blue > red + 40 && green > 140 && blue > 120)
          count++;
      }
      return count;
    }, screenshot.toString("base64"));
    expect(brightCyan).toBeLessThan(2);
    await page.waitForTimeout(180);
  }
});

test("muzzle ripple sources stay on both wet cutouts across pointer and responsive camera", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  await seek(page, 0.56);
  const canvas = scene.locator("[data-river-world] [data-river-main-water]");
  await expect(canvas).toHaveAttribute("data-water-state", "ready");
  const registration = () =>
    scene.evaluate((node) => {
      const canvas = node.querySelector<HTMLCanvasElement>(
        "[data-river-world] [data-river-main-water]",
      )!;
      const canvasRect = canvas.getBoundingClientRect();
      const read = (id: "near" | "far", coords: [number, number]) => {
        const image = node.querySelector<HTMLImageElement>(
          `[data-river-world] [data-river-layer="${id}"] img:not([data-river-mask])`,
        )!;
        const rect = image.getBoundingClientRect();
        const expected = {
          x: rect.left + (rect.width * coords[0]) / 1672,
          y: rect.top + (rect.height * coords[1]) / 941,
        };
        const [localX, localY] = (
          canvas.dataset[`ripple${id === "near" ? "Near" : "Far"}`] || "0,0"
        )
          .split(",")
          .map(Number);
        const actual = {
          x: canvasRect.left + (localX / canvas.clientWidth) * canvasRect.width,
          y:
            canvasRect.top + (localY / canvas.clientHeight) * canvasRect.height,
        };
        return Math.hypot(expected.x - actual.x, expected.y - actual.y);
      };
      return {
        near: read("near", [627, 782]),
        far: read("far", [418, 652]),
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await seek(page, 0.56);
    for (const [x, y] of [
      [width * 0.08, height * 0.3],
      [width * 0.92, height * 0.8],
    ]) {
      await page.mouse.move(x, y);
      await page.waitForTimeout(200);
      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
        )
        .toBeLessThanOrEqual(1);
      const state = await registration();
      expect(state.near).toBeLessThan(2);
      expect(state.far).toBeLessThan(2);
      expect(state.overflow).toBeLessThanOrEqual(1);
    }
  }
  await expect(scene.locator('img[src*="triceratops-near-wet"]')).toHaveCount(
    1,
  );
  await expect(scene.locator('img[src*="triceratops-far-wet"]')).toHaveCount(1);
  await expect(scene.locator('img[src*="triceratops-near-body"]')).toHaveCount(
    0,
  );
});

test("Motion off, reduced motion, Light quality and WebGL fallback retain the composition", async ({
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
    await seek(page, 0.56);
    const canvas = scene.locator("[data-river-world] [data-river-main-water]");
    await expect(
      scene.locator('[data-river-world] [data-river-layer="near"] img').first(),
    ).toHaveJSProperty("naturalWidth", 1672);
    await expect(
      scene.locator('[data-river-world] [data-river-layer="far"] img').first(),
    ).toHaveJSProperty("naturalWidth", 1672);
    if (mode === "light") {
      await expect(canvas).toHaveAttribute("data-water-state", "ready");
      const [width] = (await canvas.getAttribute("data-water-resolution"))!
        .split("x")
        .map(Number);
      expect(width).toBeLessThan(390);
      const first = Number(await canvas.getAttribute("data-water-frame"));
      await expect
        .poll(async () => Number(await canvas.getAttribute("data-water-frame")))
        .toBeGreaterThan(first);
    } else {
      await expect(canvas).toHaveCSS("opacity", "0");
      if (mode !== "fallback") {
        const first =
          Number(await canvas.getAttribute("data-water-frame")) || 0;
        await page.waitForTimeout(250);
        expect(Number(await canvas.getAttribute("data-water-frame")) || 0).toBe(
          first,
        );
      }
    }
    await context.close();
  }
});

test("water runtime pauses off scene and reinitializes on return", async ({
  page,
}) => {
  const scene = await enter(page);
  await seek(page, 0.56);
  await expect(
    scene.locator(
      '[data-river-world] [data-river-main-water][data-water-state="ready"]',
    ),
  ).toHaveCount(1);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(scene).toHaveAttribute("data-river-running", "false");
  await expect(
    scene.locator("[data-river-world] [data-river-main-water]"),
  ).toHaveCount(0);
  await seek(page, 0.56);
  await expect(
    scene.locator(
      '[data-river-world] [data-river-main-water][data-water-state="ready"]',
    ),
  ).toHaveCount(1);
  const canvas = scene.locator("[data-river-world] [data-river-main-water]");
  const first = Number(await canvas.getAttribute("data-water-frame"));
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-water-frame")))
    .toBeGreaterThan(first);
});
