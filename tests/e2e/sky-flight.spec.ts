import { expect, test, type Page } from "./ready";

async function enter(page: Page) {
  await page.goto("/#masters-of-the-sky", { waitUntil: "domcontentloaded" });
  const scene = page.locator('[data-scene="03"]');
  await expect(scene).toHaveAttribute("data-ready", "true");
  await expect(scene.locator("[data-ptero-rig]")).toHaveAttribute(
    "data-rig-ready",
    "true",
  );
  // The direct-hash anchor has one delayed stabilization pass.
  await page.waitForTimeout(500);
  return scene;
}

async function seek(page: Page, progress: number) {
  await expect
    .poll(async () => {
      await page.evaluate((value) => {
        const scene = document.querySelector<HTMLElement>('[data-scene="03"]')!;
        window.scrollTo({
          top: scene.offsetTop + (scene.offsetHeight - innerHeight) * value,
          behavior: "instant",
        });
      }, progress);
      await page.waitForTimeout(50);
      return page.evaluate((expected) => {
        const scene = document.querySelector<HTMLElement>('[data-scene="03"]')!;
        return Math.abs(Number(scene.dataset.progress) / 100 - expected);
      }, progress);
    })
    .toBeLessThan(0.015);
}

async function screenCoverage(page: Page, selector: string) {
  return page.locator(`[data-scene="03"] ${selector}`).evaluate((image) => {
    const box = image.getBoundingClientRect();
    const width = 120;
    const height = Math.round((width * innerHeight) / innerWidth);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    context.drawImage(
      image as HTMLCanvasElement | HTMLImageElement,
      (box.left * width) / innerWidth,
      (box.top * height) / innerHeight,
      (box.width * width) / innerWidth,
      (box.height * height) / innerHeight,
    );
    const pixels = context.getImageData(0, 0, width, height).data;
    let opaque = 0;
    for (let index = 3; index < pixels.length; index += 4)
      if (pixels[index] > 230) opaque++;
    return opaque / (width * height);
  });
}

test("five reversible beats change distance, scale, cloud plane and copy", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  const sampled: { scale: number; distance: number; z: number }[] = [];
  for (const [progress, phase, title] of [
    [0, 1, "Masters of the Sky"],
    [0.25, 2, "The Coming Storm"],
    [0.5, 3, "Masters of the Air"],
    [0.74, 4, "The Close Encounter"],
    [0.94, 5, "Wings Across the Sky"],
  ] as const) {
    await seek(page, progress);
    await expect(scene).toHaveAttribute("data-sky-phase", String(phase));
    await expect(scene.getByRole("heading", { name: title })).toBeVisible();
    sampled.push(
      await scene.locator("[data-ptero-rig]").evaluate((node) => ({
        scale: Number((node as HTMLElement).dataset.flightScale),
        distance: Number((node as HTMLElement).dataset.flightDistance),
        z: Number((node as HTMLElement).dataset.flightZ),
      })),
    );
  }
  expect(sampled.map((item) => item.scale)).toEqual(
    [...sampled.map((item) => item.scale)].sort((a, b) => a - b),
  );
  expect(sampled.map((item) => item.distance)).toEqual(
    [...sampled.map((item) => item.distance)].sort((a, b) => b - a),
  );
  expect(sampled.map((item) => item.z)).toEqual([35, 35, 45, 55, 75]);
  await seek(page, 0.5);
  await expect(scene).toHaveAttribute("data-sky-phase", "3");
  await expect(scene.locator("[data-ptero-rig]")).toHaveAttribute(
    "data-flight-approach",
    "0.000",
  );
});

test("the leading flyer stays in front of the ridge in both directions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1721, height: 961 });
  const scene = await enter(page);
  const cliff = await scene
    .locator('[data-sky-layer="cliffs"]')
    .evaluate((node) => Number(getComputedStyle(node).zIndex));
  for (const progress of [0.338, 0.342, 0.338]) {
    await seek(page, progress);
    const layer = await scene
      .locator("[data-ptero-world]")
      .evaluate((node) => Number(getComputedStyle(node).zIndex));
    expect(layer).toBeGreaterThan(cliff);
  }
});

test("camera response grows with flight depth while autonomous flight continues", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  const readX = async () =>
    scene
      .locator("[data-ptero-pointer]")
      .evaluate(
        (node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m41,
      );
  const amplitudes: number[] = [];
  for (const progress of [0.08, 0.74]) {
    await seek(page, progress);
    await page.mouse.move(30, 450);
    await page.waitForTimeout(600);
    const left = await readX();
    await page.mouse.move(1410, 450);
    await page.waitForTimeout(600);
    amplitudes.push(Math.abs((await readX()) - left));
  }
  expect(amplitudes[0]).toBeGreaterThan(30);
  expect(amplitudes[1]).toBeGreaterThan(amplitudes[0] * 1.5);
  await seek(page, 0.52);
  await page.mouse.move(720, 450);
  const first = await scene.locator("[data-ptero-rig]").evaluate((node) => ({
    x: getComputedStyle(node).left,
    frame: Number((node as HTMLElement).dataset.rigFrame),
  }));
  const flockBefore = await scene
    .locator("[data-sky-far-flyers]")
    .getAttribute("data-flyer-phases");
  await page.waitForTimeout(2000);
  const later = await scene.locator("[data-ptero-rig]").evaluate((node) => ({
    x: getComputedStyle(node).left,
    frame: Number((node as HTMLElement).dataset.rigFrame),
  }));
  expect(later.x).not.toBe(first.x);
  expect(later.frame).toBeGreaterThan(first.frame);
  expect(
    await scene
      .locator("[data-sky-far-flyers]")
      .getAttribute("data-flyer-phases"),
  ).not.toBe(flockBefore);
});

test("shadow stays on cliff rock and the live wing approach reverses", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  await seek(page, 0.76);
  const shadow = scene.locator("[data-sky-shadow]");
  await expect(shadow).toHaveAttribute(
    "data-shadow-mask",
    "cliff-rock-minus-water",
  );
  const pixels = await shadow.evaluate((node) => {
    const canvas = node as HTMLCanvasElement;
    const data = canvas
      .getContext("2d")!
      .getImageData(0, 0, canvas.width, canvas.height).data;
    let visible = 0;
    for (let index = 3; index < data.length; index += 4)
      if (data[index]) visible++;
    return visible;
  });
  expect(pixels).toBeGreaterThan(100);
  await seek(page, 0.99);
  await expect(scene).toHaveAttribute("data-wing-active", "true");
  expect(
    Number(
      await scene.locator("[data-ptero-rig]").getAttribute("data-flight-scale"),
    ),
  ).toBeGreaterThan(15);
  expect(await screenCoverage(page, "[data-ptero-mesh]")).toBeGreaterThan(0.99);
  await expect(scene.locator("[data-sky-wing-detail]")).toHaveCSS(
    "opacity",
    "1",
  );
  await page.locator("#river-of-armor").scrollIntoViewIfNeeded();
  await expect(page.locator("#river-of-armor")).toBeInViewport();
  await seek(page, 0.72);
  await expect(scene).toHaveAttribute("data-wing-active", "false");
  await expect(scene.locator("[data-ptero-rig]")).toHaveAttribute(
    "data-flight-approach",
    "0.000",
  );
  await expect(scene.locator("[data-sky-wing-detail]")).toHaveCSS(
    "opacity",
    "0",
  );
});

test("the same wing fills the lens before its sharp detail and restores inspection", async ({
  page,
}) => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    const scene = await enter(page);
    const rig = scene.locator("[data-ptero-rig]");
    const detail = scene.locator("[data-sky-wing-detail]");
    await seek(page, 0.86);
    await expect
      .poll(() => scene.locator("[data-sky-hotspot]:not([hidden])").count())
      .toBeGreaterThan(0);
    await expect(detail).toHaveCSS("opacity", "0");
    await seek(page, 0.925);
    expect(Number(await rig.getAttribute("data-flight-scale"))).toBeGreaterThan(
      3.5,
    );
    await expect(rig).toHaveAttribute("data-rig-deflection", "0.0000");
    await expect(detail).toHaveCSS("opacity", "0");
    await seek(page, 0.98);
    expect(await screenCoverage(page, "[data-ptero-mesh]")).toBeGreaterThan(
      0.99,
    );
    await seek(page, 0.99);
    await expect(detail).toHaveCSS("opacity", "1");
    expect(
      await screenCoverage(page, "[data-sky-wing-detail] img"),
    ).toBeGreaterThan(0.995);
    expect(
      await detail
        .locator("img")
        .evaluate((image) => (image as HTMLImageElement).naturalWidth > 0),
    ).toBe(true);
    await expect(scene.locator("[data-sky-wing-transition]")).toHaveCount(0);
    await expect(scene.locator("[data-sky-hotspot]:not([hidden])")).toHaveCount(
      0,
    );
    await page.locator("#river-of-armor").scrollIntoViewIfNeeded();
    await expect(page.locator("#river-of-armor")).toBeInViewport();
    await seek(page, 0.86);
    await expect(detail).toHaveCSS("opacity", "0");
    await expect
      .poll(() => scene.locator("[data-sky-hotspot]:not([hidden])").count())
      .toBeGreaterThan(0);
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      )
      .toBe(true);
  }
});

test("Motion off keeps all beats and a safe route to Chapter 04", async ({
  page,
}) => {
  const scene = await enter(page);
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "On", exact: true }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(scene).toHaveAttribute("data-sky-running", "false");
  for (const [progress, phase] of [
    [0.1, 1],
    [0.5, 3],
    [0.75, 4],
    [0.95, 5],
  ] as const) {
    await seek(page, progress);
    await expect(scene).toHaveAttribute("data-sky-phase", String(phase));
    await expect(scene.locator("[data-ptero-rig]")).toHaveAttribute(
      "data-rig-deflection",
      "0.0000",
    );
  }
  await expect(scene.locator("[data-sky-wing-detail]")).toHaveCSS(
    "opacity",
    "0",
  );
  expect(
    Number(
      await scene.locator("[data-ptero-rig]").getAttribute("data-flight-scale"),
    ),
  ).toBeLessThan(2);
  await page.locator("#river-of-armor").scrollIntoViewIfNeeded();
  await expect(page.locator("#river-of-armor")).toBeInViewport();
});

test("the supplied silhouette remains a shadow fallback without WebGL", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (type: string, ...args: unknown[]) {
        if (type === "webgl" || type === "experimental-webgl") return null;
        return Reflect.apply(native, this, [type, ...args]);
      },
    });
  });
  await page.goto("/#masters-of-the-sky", { waitUntil: "domcontentloaded" });
  const scene = page.locator('[data-scene="03"]');
  await expect(scene).toHaveAttribute("data-ready", "true");
  await page.waitForTimeout(500);
  await seek(page, 0.76);
  await expect(scene.locator("[data-ptero-rig]")).toHaveAttribute(
    "data-rig-ready",
    "false",
  );
  await expect(scene.locator("[data-sky-shadow]")).toHaveAttribute(
    "data-shadow-source",
    "static-fallback",
  );
  const fallback = scene.locator("img[class*='pterosaurFallback']");
  await expect(fallback.first()).toBeVisible();
});

test("portrait path retains animal, sky and waterfall without overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const scene = await enter(page);
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 440, height: 956 },
  ]) {
    await page.setViewportSize(viewport);
    for (const progress of [0, 0.5, 0.76, 0.96]) {
      await seek(page, progress);
      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
        )
        .toBe(true);
      const state = await scene.evaluate((node) => {
        const animal = node
          .querySelector<HTMLElement>("[data-ptero-depth]")!
          .getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth > innerWidth + 1,
          visible:
            animal.right > 0 &&
            animal.left < innerWidth &&
            animal.bottom > 0 &&
            animal.top < innerHeight,
          waterfall: Boolean(node.querySelector("[data-sky-water]")),
        };
      });
      expect(state.overflow).toBe(false);
      expect(state.visible).toBe(true);
      expect(state.waterfall).toBe(true);
    }
  }
});
