import { expect, test, type Page } from "@playwright/test";
import { chapterTimeline } from "../../src/scenes/river/riverChapterTimeline";

async function enter(page: Page) {
  await page.goto("/#river-of-armor", { waitUntil: "domcontentloaded" });
  const scene = page.locator('[data-scene="04"]');
  await expect(scene).toHaveAttribute("data-ready", "true");
  await expect(
    scene.locator('[data-river-world] [data-river-layer="base"] img').first(),
  ).toHaveJSProperty("naturalWidth", 1672);
  await page.waitForTimeout(500); // Let direct-hash restoration settle.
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
      await page.waitForTimeout(50);
      return page.locator('[data-scene="04"]').evaluate(
        (node, targets) => {
          const { chapterTarget, riverProgress } = targets;
          const rect = node.getBoundingClientRect();
          const geometryProgress =
            -rect.top / Math.max(1, rect.height - innerHeight);
          const progressError = Math.abs(
            Number(node.dataset.progress) / 100 - chapterTarget,
          );
          const expectedPhase = riverProgress < 0.32 ? "1" : "2";
          return Math.max(
            Math.abs(geometryProgress - chapterTarget),
            progressError,
            node.dataset.riverPhase === expectedPhase ? 0 : 1,
          );
        },
        { chapterTarget, riverProgress: progress },
      );
    })
    .toBeLessThan(0.015);
}

test("River Approach reveals two independent wet animals and reverses", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  await seek(page, 0);
  await expect(scene).toHaveAttribute("data-river-phase", "1");
  await expect(
    scene.getByRole("heading", { name: "River of Armor" }),
  ).toBeVisible();
  await seek(page, 0.24);
  const farEarly = await scene.evaluate((node) =>
    Number(getComputedStyle(node).getPropertyValue("--river-far-opacity")),
  );
  const nearEarly = await scene.evaluate((node) =>
    Number(getComputedStyle(node).getPropertyValue("--river-near-opacity")),
  );
  expect(farEarly).toBeGreaterThan(nearEarly);
  await seek(page, 0.56);
  await expect(scene).toHaveAttribute("data-river-phase", "2");
  await expect(
    scene.getByRole("heading", { name: "Giants at the Water" }),
  ).toBeVisible();
  for (const id of ["far", "near"]) {
    const layer = scene.locator(
      `[data-river-world] [data-river-layer="${id}"]`,
    );
    await expect(layer).toHaveCSS("opacity", "1");
    expect(
      await layer
        .locator("img")
        .first()
        .evaluate((image) => (image as HTMLImageElement).naturalWidth),
    ).toBe(1672);
  }
  await expect(scene.locator('img[src*="triceratops-near-body"]')).toHaveCount(
    0,
  );
  await expect(scene.locator('img[src*="triceratops-far-body"]')).toHaveCount(
    0,
  );
  await seek(page, 0);
  await expect(scene).toHaveAttribute("data-river-phase", "1");
  await expect(
    scene.locator('[data-river-world] [data-river-layer="near"]'),
  ).toHaveCSS("opacity", "0");
});

test("River Approach keeps a painted background while its cutout planes move", async ({
  page,
}) => {
  const scene = await enter(page);
  const viewport = scene.locator("[data-river-viewport]");
  await expect(viewport).toHaveCSS("background-image", /s04-river-base\.webp/);
  const fallbackWidth = await viewport.evaluate(async (node) => {
    const url =
      getComputedStyle(node).backgroundImage.match(/url\("?([^"\)]+)"?\)/)?.[1];
    if (!url) return 0;
    const image = new Image();
    image.src = url;
    await image.decode();
    return image.naturalWidth;
  });
  expect(fallbackWidth).toBe(1672);

  const world = scene.locator("[data-river-world]");
  await seek(page, 0);
  const initialTransform = await world.evaluate(
    (node) => getComputedStyle(node).transform,
  );
  await seek(page, 0.3);
  await expect
    .poll(() => world.evaluate((node) => getComputedStyle(node).transform))
    .toBe(initialTransform);
  for (const id of ["mountainFar", "mountainMid", "mountainNear"])
    await expect(scene.locator(`[data-river-layer="${id}"]`)).toHaveCSS(
      "mask-image",
      "none",
    );
});

test("registered animal masks share their artwork transforms", async ({
  page,
}) => {
  const scene = await enter(page);
  await seek(page, 0.56);
  for (const [id, name] of [
    ["near", "triceratops-near-reflection-mask"],
    ["far", "triceratops-far-reflection-mask"],
  ] as const) {
    const layer = scene.locator(
      `[data-river-world] [data-river-layer="${id}"]`,
    );
    const result = await layer.evaluate((node, maskName) => {
      const frame = node.querySelector("[data-river-frame]") as HTMLElement;
      const art = frame.querySelector<HTMLImageElement>(
        "img:not([data-river-mask])",
      )!;
      const mask = frame.querySelector<HTMLImageElement>(
        `[data-river-mask="${maskName}"]`,
      )!;
      const a = art.getBoundingClientRect();
      const b = mask.getBoundingClientRect();
      return {
        same:
          Math.abs(a.x - b.x) < 0.5 &&
          Math.abs(a.y - b.y) < 0.5 &&
          Math.abs(a.width - b.width) < 0.5 &&
          Math.abs(a.height - b.height) < 0.5,
        loaded: mask.naturalWidth === 1672,
      };
    }, name);
    expect(result.same).toBe(true);
    expect(result.loaded).toBe(true);
  }
  await expect(
    scene.locator('[data-river-world] [data-river-layer="base"] img'),
  ).toHaveCount(1);
});

test("shared river camera keeps anatomical and water contacts registered at every pointer extreme", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  await seek(page, 0.56);
  await expect(scene).toHaveAttribute("data-river-running", "true");
  await expect(scene.locator("[data-river-group]")).toHaveCount(1);
  for (const id of ["base", "far", "near"]) {
    await expect(
      scene.locator(`[data-river-world] [data-river-layer="${id}"]`),
    ).toHaveCount(1);
    await expect(
      scene.locator(
        `[data-river-world] [data-river-layer="${id}"] [data-river-motion]`,
      ),
    ).toHaveCount(0);
  }

  const measure = () =>
    scene.evaluate((node) => {
      const image = (id: string, masked = false) =>
        node.querySelector<HTMLImageElement>(
          `[data-river-world] [data-river-layer="${id}"] img${masked ? "[data-river-mask]" : ":not([data-river-mask])"}`,
        )!;
      const point = (id: string, x: number, y: number, masked = false) => {
        const rect = image(id, masked).getBoundingClientRect();
        return {
          x: rect.left + (rect.width * x) / 1672,
          y: rect.top + (rect.height * y) / 941,
        };
      };
      const offset = (id: string, x: number, y: number, masked = false) => {
        const art = point(id, x, y, masked);
        const river = point("base", x, y);
        return { x: art.x - river.x, y: art.y - river.y };
      };
      const value = (id: string, axis: string) =>
        Number(
          node
            .querySelector<HTMLElement>(`[data-river-motion="${id}"]`)!
            .style.getPropertyValue(`--river-${axis}`)
            .replace("px", ""),
        );
      return {
        muzzleNear: offset("near", 627, 732),
        forelegNear: offset("near", 1150, 763),
        muzzleFar: offset("far", 418, 627),
        nearMask: offset("near", 627, 732, true),
        farMask: offset("far", 418, 627, true),
        worldX: value("world", "pointer-x"),
        worldY: value("world", "pointer-y"),
        canopyX: value("canopy", "pointer-x"),
      };
    });
  const contacts = ["muzzleNear", "forelegNear", "muzzleFar"] as const;
  const sameContact = (
    actual: Awaited<ReturnType<typeof measure>>,
    reference: Awaited<ReturnType<typeof measure>>,
    tolerance = 1.5,
  ) => {
    for (const id of contacts) {
      expect(Math.abs(actual[id].x - reference[id].x)).toBeLessThan(tolerance);
      expect(Math.abs(actual[id].y - reference[id].y)).toBeLessThan(tolerance);
    }
    expect(Math.abs(actual.nearMask.x - actual.muzzleNear.x)).toBeLessThan(0.5);
    expect(Math.abs(actual.nearMask.y - actual.muzzleNear.y)).toBeLessThan(0.5);
    expect(Math.abs(actual.farMask.x - actual.muzzleFar.x)).toBeLessThan(0.5);
    expect(Math.abs(actual.farMask.y - actual.muzzleFar.y)).toBeLessThan(0.5);
  };

  const positions = [
    [720, 450],
    [8, 450],
    [1432, 450],
    [720, 100],
    [720, 850],
    [8, 100],
    [1432, 100],
    [8, 850],
    [1432, 850],
  ];
  const samples = [];
  for (const [x, y] of positions) {
    await page.mouse.move(x, y);
    await page.waitForTimeout(650);
    samples.push(await measure());
  }
  for (const sample of samples) sameContact(sample, samples[0]);
  expect(samples[1].worldX).toBeGreaterThan(5);
  expect(samples[2].worldX).toBeLessThan(-5);
  expect(samples[3].worldY).toBeGreaterThan(3);
  expect(samples[4].worldY).toBeLessThan(-3);
  expect(Math.abs(samples[1].canopyX - samples[1].worldX)).toBeLessThan(5.5);
  await expect(scene.locator('[data-river-layer="rocks"]')).toHaveCount(0);

  await page.mouse.move(720, 450);
  await page.waitForTimeout(600);
  const idleStart = await measure();
  await page.waitForTimeout(1300);
  const idleEnd = await measure();
  sameContact(idleEnd, idleStart);

  await seek(page, 0);
  const wideCamera = await measure();
  await seek(page, 0.2);
  const closeCamera = await measure();
  sameContact(closeCamera, wideCamera);
});

test("desktop, tablet and phone views retain river, animals and controls without overflow", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const scene = await enter(page);
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 375, height: 812 },
    { width: 390, height: 844 },
    { width: 402, height: 874 },
    { width: 440, height: 956 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
    { width: 1280, height: 800 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 },
    { width: 2560, height: 1440 },
  ]) {
    await page.setViewportSize(viewport);
    await seek(page, 0.56);
    await expect(
      scene.locator('[data-river-world] [data-river-layer="near"] img').first(),
    ).toBeAttached();
    await expect(
      scene.locator('[data-river-world] [data-river-layer="far"] img').first(),
    ).toBeAttached();
    await expect(
      scene.getByRole("heading", { name: "Giants at the Water" }),
    ).toBeInViewport();
    const state = await scene.evaluate((node) => {
      const intersection = (
        id: string,
        bbox: [number, number, number, number],
      ) => {
        const rect = node
          .querySelector<HTMLImageElement>(
            `[data-river-world] [data-river-layer="${id}"] img:not([data-river-mask])`,
          )!
          .getBoundingClientRect();
        const x1 = rect.left + (rect.width * bbox[0]) / 1672;
        const x2 = rect.left + (rect.width * bbox[2]) / 1672;
        return Math.max(0, Math.min(innerWidth, x2) - Math.max(0, x1));
      };
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        nearWidth: intersection("near", [109, 23, 1672, 941]),
        farWidth: intersection("far", [0, 141, 543, 844]),
      };
    });
    expect(state.overflow).toBeLessThanOrEqual(1);
    expect(state.nearWidth).toBeGreaterThan(viewport.width * 0.18);
    expect(state.farWidth).toBeGreaterThan(viewport.width * 0.04);
  }
  expect(errors).toEqual([]);
});

test("Motion off and reduced motion preserve both phases and static composition", async ({
  browser,
}) => {
  for (const mode of ["off", "reduced", "light"] as const) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: mode === "reduced" ? "reduce" : "no-preference",
    });
    await context.addInitScript(
      (value) =>
        localStorage.setItem("primal-preferences", JSON.stringify(value)),
      {
        motionEnabled: mode !== "off",
        quality: mode === "light" ? "light" : "full",
      },
    );
    const page = await context.newPage();
    const scene = await enter(page);
    await seek(page, 0.56);
    await expect(scene).toHaveAttribute("data-river-phase", "2");
    await expect(
      scene.locator('[data-river-world] [data-river-layer="near"]'),
    ).toHaveCSS("opacity", "1");
    await expect(scene).toHaveAttribute(
      "data-river-running",
      mode === "light" ? "true" : "false",
    );
    await context.close();
  }
});

test("covered sky exit hands off to the river and reverses", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  const sky = page.locator('[data-scene="03"]');
  await page.evaluate(() => {
    const node = document.querySelector<HTMLElement>('[data-scene="03"]')!;
    window.scrollTo({
      top: node.offsetTop + (node.offsetHeight - innerHeight) * 0.99,
      behavior: "instant",
    });
  });
  await expect(sky).toHaveAttribute("data-wing-active", "true");
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toBeInViewport();
  await expect(
    scene.locator('[data-river-world] [data-river-layer="base"] img').first(),
  ).toHaveJSProperty("naturalWidth", 1672);
  await seek(page, 0.56);
  await expect(
    scene.getByRole("heading", { name: "Giants at the Water" }),
  ).toBeVisible();
  await page.evaluate(() => {
    const node = document.querySelector<HTMLElement>('[data-scene="03"]')!;
    window.scrollTo({
      top: node.offsetTop + (node.offsetHeight - innerHeight) * 0.86,
      behavior: "instant",
    });
  });
  await expect(sky).toHaveAttribute("data-wing-active", "false");
});
