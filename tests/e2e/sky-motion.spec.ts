import { expect, test, type Page } from "./ready";

async function enterSky(page: Page) {
  await page.goto("/#masters-of-the-sky", { waitUntil: "domcontentloaded" });
  const scene = page.locator('[data-scene="03"]');
  await expect(scene).toHaveAttribute("data-ready", "true");
  await expect(scene).toHaveAttribute("data-sky-running", "true");
  await expect(scene.locator("[data-sky-water]")).toHaveAttribute(
    "data-water-ready",
    "true",
  );
  await page.waitForTimeout(550);
  return scene;
}

test("the sky, rain and masked water keep moving without input", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const scene = await enterSky(page);
  const first = await scene.evaluate((node) => {
    const canvas = node.querySelector<HTMLCanvasElement>("[data-sky-water]")!;
    return {
      time: Number(node.dataset.weatherTime),
      idle: getComputedStyle(
        node.querySelector('[data-sky-layer="cliffs"] [data-sky-idle]')!,
      ).transform,
      cloud: Number(
        node.querySelector<HTMLElement>(
          '[data-sky-cloud="nearClouds"][data-cloud-copy="primary"]',
        )!.dataset.cloudTravel,
      ),
      waterFrame: Number(canvas.dataset.waterFrame),
      water: [
        ...canvas
          .getContext("2d")!
          .getImageData(0, 0, canvas.width, canvas.height).data,
      ],
    };
  });
  await page.waitForTimeout(1800);
  const second = await scene.evaluate((node) => {
    const canvas = node.querySelector<HTMLCanvasElement>("[data-sky-water]")!;
    return {
      time: Number(node.dataset.weatherTime),
      idle: getComputedStyle(
        node.querySelector('[data-sky-layer="cliffs"] [data-sky-idle]')!,
      ).transform,
      cloud: Number(
        node.querySelector<HTMLElement>(
          '[data-sky-cloud="nearClouds"][data-cloud-copy="primary"]',
        )!.dataset.cloudTravel,
      ),
      waterFrame: Number(canvas.dataset.waterFrame),
      water: [
        ...canvas
          .getContext("2d")!
          .getImageData(0, 0, canvas.width, canvas.height).data,
      ],
      rain: [
        ...node.querySelectorAll<HTMLCanvasElement>("[data-sky-rain]"),
      ].map((element) => Number(element.dataset.particleActive)),
      maskCount: canvas.dataset.maskCount,
    };
  });
  let changed = 0;
  for (let index = 0; index < first.water.length; index += 4) {
    if (
      Math.abs(first.water[index] - second.water[index]) +
        Math.abs(first.water[index + 3] - second.water[index + 3]) >
      25
    )
      changed++;
  }
  expect(second.time).toBeGreaterThan(first.time + 1);
  expect(second.cloud).toBeGreaterThan(first.cloud + 25);
  expect(second.idle).not.toBe(first.idle);
  expect(second.waterFrame).toBeGreaterThan(first.waterFrame + 20);
  expect(changed).toBeGreaterThan(800);
  expect(second.maskCount).toBe("10");
  await expect(scene.locator("[data-sky-water]")).toHaveAttribute(
    "data-combined-mask",
    "true",
  );
  expect(second.rain.every((count) => count > 5)).toBe(true);
  expect(errors).toEqual([]);
});

test("clouds travel in one direction and wrap only outside the viewport", async ({
  page,
}) => {
  const scene = await enterSky(page);
  await scene.evaluate((node) => (node.dataset.skyTimeScale = "30"));
  const cloud = scene.locator(
    '[data-sky-cloud="nearClouds"][data-cloud-copy="primary"]',
  );
  await expect
    .poll(() => cloud.getAttribute("data-cloud-wrap"), { timeout: 10_000 })
    .toBe("1");
  await expect(cloud).toHaveAttribute("data-wrap-outside", "true");
  const state = await cloud.evaluate((node) => {
    const image = node as HTMLImageElement;
    return {
      left: image.offsetLeft + Number(image.dataset.cloudTravel),
      width: image.offsetWidth,
      viewport: image.closest<HTMLElement>("[data-sky-viewport]")!.clientWidth,
    };
  });
  expect(state.left + state.width).toBeLessThan(state.viewport);
  await scene.evaluate((node) => (node.dataset.skyTimeScale = "1"));
});

test("scroll separates rocks while water follows cliffs and weather time keeps advancing", async ({
  page,
}) => {
  const scene = await enterSky(page);
  const before = Number(await scene.getAttribute("data-weather-time"));
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    const node = document.querySelector<HTMLElement>('[data-scene="03"]')!;
    window.scrollTo({
      top: node.offsetTop + (node.offsetHeight - innerHeight) * 0.78,
      behavior: "instant",
    });
  });
  await expect
    .poll(async () => Number(await scene.getAttribute("data-progress")))
    .toBeGreaterThan(75);
  await expect
    .poll(async () =>
      Number(
        await scene
          .locator('[data-sky-layer="leftRock"]')
          .getAttribute("data-camera-x"),
      ),
    )
    .toBeLessThan(-70);
  const advanced = await scene.evaluate((node) => {
    const plate = node
      .querySelector<HTMLElement>("[data-sky-cliff-plate]")!
      .getBoundingClientRect();
    const water = node
      .querySelector<HTMLCanvasElement>("[data-sky-water]")!
      .getBoundingClientRect();
    return {
      left: Number(
        node.querySelector<HTMLElement>('[data-sky-layer="leftRock"]')!.dataset
          .cameraX,
      ),
      right: Number(
        node.querySelector<HTMLElement>('[data-sky-layer="rightRock"]')!.dataset
          .cameraX,
      ),
      alignment: Math.max(
        Math.abs(plate.left - water.left),
        Math.abs(plate.top - water.top),
        Math.abs(plate.width - water.width),
      ),
    };
  });
  expect(advanced.left).toBeLessThan(-70);
  expect(advanced.right).toBeGreaterThan(70);
  expect(advanced.alignment).toBeLessThan(1);
  await page.evaluate(() => {
    const node = document.querySelector<HTMLElement>('[data-scene="03"]')!;
    window.scrollTo({
      top: node.offsetTop + (node.offsetHeight - innerHeight) * 0.15,
      behavior: "instant",
    });
  });
  await expect
    .poll(async () => Number(await scene.getAttribute("data-progress")))
    .toBeLessThan(18);
  await expect
    .poll(async () =>
      Number(
        await scene
          .locator('[data-sky-layer="leftRock"]')
          .getAttribute("data-camera-x"),
      ),
    )
    .toBeGreaterThan(advanced.left);
  expect(Number(await scene.getAttribute("data-weather-time"))).toBeGreaterThan(
    before,
  );
});

test("motion, quality, reduced motion and tab visibility gate all active effects", async ({
  page,
}) => {
  const scene = await enterSky(page);
  const fullCapacity = Number(
    await scene
      .locator('[data-sky-rain="mid"]')
      .getAttribute("data-particle-capacity"),
  );
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "Light", exact: true }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect
    .poll(async () =>
      Number(
        await scene
          .locator('[data-sky-rain="mid"]')
          .getAttribute("data-particle-capacity"),
      ),
    )
    .toBeLessThan(fullCapacity);
  await expect(scene.locator("[data-sky-water]")).toHaveAttribute(
    "width",
    "724",
  );
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "On", exact: true }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(scene).toHaveAttribute("data-sky-running", "false");
  await expect(scene.locator('[data-sky-rain="mid"]')).toHaveAttribute(
    "data-particle-active",
    "0",
  );
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "Off", exact: true }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(scene).toHaveAttribute("data-sky-running", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(scene).toHaveAttribute("data-sky-running", "false");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(scene).toHaveAttribute("data-sky-running", "true");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(scene).toHaveAttribute("data-sky-running", "false");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => false,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(scene).toHaveAttribute("data-sky-running", "true");
  await page.locator("#river-of-armor").scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute("data-sky-running", "false");
});

test("diagnostic lightning is local and settles without repeated flashes", async ({
  page,
}) => {
  const scene = await enterSky(page);
  await scene.evaluate((node) =>
    node.setAttribute("data-sky-lightning-now", ""),
  );
  await expect(scene).toHaveAttribute("data-lightning-count", "1");
  await expect
    .poll(() =>
      scene
        .locator("[data-sky-lightning]")
        .evaluate((node) => Number(getComputedStyle(node).opacity)),
    )
    .toBeGreaterThan(0.15);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(scene).toHaveAttribute("data-sky-running", "false");
  await expect(scene.locator("[data-sky-lightning]")).toHaveCSS("opacity", "0");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => false,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(scene).toHaveAttribute("data-sky-running", "true");
  await expect
    .poll(() =>
      scene
        .locator("[data-sky-lightning]")
        .evaluate((node) => Number(getComputedStyle(node).opacity)),
    )
    .toBe(0);
  await expect(scene).toHaveAttribute("data-lightning-count", "1");
});
