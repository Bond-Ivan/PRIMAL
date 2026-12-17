import { expect, test, type Page } from "./ready";

async function enter(page: Page) {
  await page.goto("/#into-the-depths", { waitUntil: "domcontentloaded" });
  const chapter = page.locator("#into-the-depths");
  await page.evaluate(() =>
    document
      .querySelector<HTMLElement>("#into-the-depths")!
      .scrollIntoView({ behavior: "instant" }),
  );
  await expect(chapter).toHaveAttribute("data-ready", "true");
  return chapter;
}

async function seek(page: Page, progress: number) {
  await expect
    .poll(async () => {
      await page.evaluate((value) => {
        const section =
          document.querySelector<HTMLElement>("#into-the-depths")!;
        scrollTo({
          top: section.offsetTop + (section.offsetHeight - innerHeight) * value,
          behavior: "instant",
        });
      }, progress);
      await page.waitForTimeout(55);
      return Math.abs(
        Number(
          await page.locator("#into-the-depths").getAttribute("data-progress"),
        ) -
          progress * 100,
      );
    })
    .toBeLessThan(2);
}

test("one mesh, registered masks and nature continue at a fixed Leviathan camera", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const chapter = await enter(page);
  await seek(page, 0.9);
  const animal = chapter.locator('[data-ocean-layer="mosasaur"]');
  await expect(animal).toHaveAttribute("data-rig-ready", "true");
  await expect(animal).toHaveAttribute("data-rig-active", "true");
  await expect(chapter.locator("[data-ocean-animal]")).toHaveCount(1);
  await expect(chapter.locator("canvas")).toHaveCount(3);
  await expect(chapter.locator("[data-ocean-caustics]")).toHaveCount(4);
  for (const id of ["base", "midground", "rockLeft", "rockRight"]) {
    const mask = await chapter
      .locator('[data-ocean-caustics="' + id + '"]')
      .evaluate((node) => getComputedStyle(node).maskImage);
    expect(mask).toContain("caustics-alpha.png");
  }
  const registration = () =>
    chapter.evaluate((node) => {
      const rock = node.querySelector<HTMLElement>(
        '[data-ocean-layer="rockLeft"]',
      )!;
      const image = rock.querySelector("img")!.getBoundingClientRect();
      const light = rock
        .querySelector("[data-ocean-caustics]")!
        .getBoundingClientRect();
      const animalImage = node
        .querySelector('[data-ocean-layer="mosasaur"] img')!
        .getBoundingClientRect();
      const mesh = node
        .querySelector("[data-ocean-rig]")!
        .getBoundingClientRect();
      return {
        rockDelta: Math.max(
          Math.abs(image.left - light.left),
          Math.abs(image.top - light.top),
          Math.abs(image.width - light.width),
          Math.abs(image.height - light.height),
        ),
        animalDelta: Math.max(
          Math.abs(mesh.left + (112 / 2396) * mesh.width - animalImage.left),
          Math.abs(mesh.top + (176 / 1076) * mesh.height - animalImage.top),
        ),
      };
    });
  expect((await registration()).rockDelta).toBeLessThan(1);
  expect((await registration()).animalDelta).toBeLessThan(2);
  await chapter.locator("[data-ocean-viewport]").evaluate((node) =>
    node.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerType: "mouse",
        clientX: innerWidth - 30,
        clientY: 30,
      }),
    ),
  );
  await page.waitForTimeout(350);
  expect((await registration()).rockDelta).toBeLessThan(1);
  expect((await registration()).animalDelta).toBeLessThan(2);
  const values = async () =>
    chapter.evaluate((node) => ({
      progress: Number(node.dataset.progress),
      time: Number(node.dataset.oceanEffectTime),
      rig: Number(
        node.querySelector<HTMLCanvasElement>("[data-ocean-rig]")!.dataset
          .rigFrame,
      ),
      surface: Number(
        node.querySelector<HTMLCanvasElement>("[data-ocean-surface]")!.dataset
          .surfaceFrame,
      ),
      atmosphere: Number(
        node.querySelector<HTMLCanvasElement>("[data-ocean-atmosphere]")!
          .dataset.atmosphereFrame,
      ),
      fish: getComputedStyle(
        node.querySelector('[data-ocean-layer="fishNear"] img')!,
      ).transform,
      caustics: getComputedStyle(
        node.querySelector('[data-ocean-caustics="midground"]')!,
        "::before",
      ).transform,
    }));
  const before = await values();
  await page.waitForTimeout(1500);
  const after = await values();
  expect(Math.abs(after.progress - before.progress)).toBeLessThan(0.5);
  expect(after.time - before.time).toBeGreaterThan(1);
  expect(after.rig - before.rig).toBeGreaterThan(15);
  expect(after.surface - before.surface).toBeGreaterThan(15);
  expect(after.atmosphere - before.atmosphere).toBeGreaterThan(15);
  expect(after.fish).not.toBe(before.fish);
  expect(after.caustics).not.toBe(before.caustics);
  expect(errors).toEqual([]);
});

test("Motion off, Light and reduced motion retain the scene with distinct effect gates", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() =>
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({ motionEnabled: false, quality: "full" }),
    ),
  );
  const chapter = await enter(page);
  await seek(page, 0.9);
  await expect(chapter).toHaveAttribute("data-ocean-nature-running", "false");
  await expect(
    chapter.locator('[data-ocean-layer="mosasaur"]'),
  ).toHaveAttribute("data-rig-active", "false");
  await expect(chapter.locator("[data-ocean-animal]")).toHaveCount(1);
  const still = await chapter.getAttribute("data-ocean-effect-time");
  await page.waitForTimeout(350);
  expect(await chapter.getAttribute("data-ocean-effect-time")).toBe(still);

  await page.addInitScript(() =>
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({ motionEnabled: true, quality: "light" }),
    ),
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(chapter).toHaveAttribute("data-ready", "true");
  await seek(page, 0.9);
  await expect(chapter).toHaveAttribute("data-ocean-running", "false");
  await expect(chapter).toHaveAttribute("data-ocean-nature-running", "true");
  await expect(
    chapter.locator('[data-ocean-layer="mosasaur"]'),
  ).toHaveAttribute("data-rig-active", "true");
  const atmosphere = chapter.locator("[data-ocean-atmosphere]");
  await expect(atmosphere).toHaveAttribute("data-atmosphere-motes", "18");
  await expect(atmosphere).toHaveAttribute("data-atmosphere-bubbles", "3");
  expect(
    await chapter
      .locator("[data-ocean-rig]")
      .evaluate((node) => (node as HTMLCanvasElement).width),
  ).toBeLessThanOrEqual(960);

  await page.addInitScript(() =>
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({ motionEnabled: true, quality: "full" }),
    ),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(chapter).toHaveAttribute("data-ready", "true");
  await seek(page, 0.9);
  await expect(chapter).toHaveAttribute("data-ocean-nature-running", "false");
  await expect(
    chapter.locator('[data-ocean-layer="mosasaur"]'),
  ).toHaveAttribute("data-rig-active", "false");
  await expect(chapter).toHaveAttribute("data-ocean-beat", "leviathan");
});

test("no WebGL shows the master while the ocean remains alive", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      ...args: unknown[]
    ) {
      if (kind === "webgl" || kind === "webgl2") return null;
      return Reflect.apply(original, this, [kind, ...args]);
    } as typeof original;
  });
  const chapter = await enter(page);
  await seek(page, 0.9);
  const animal = chapter.locator('[data-ocean-layer="mosasaur"]');
  await expect(animal).toHaveAttribute("data-rig-fallback", "true");
  await expect(animal).toHaveAttribute("data-rig-active", "false");
  await expect(chapter.locator("[data-ocean-animal]")).toHaveCount(1);
  await expect(chapter.locator("[data-ocean-atmosphere]")).toHaveAttribute(
    "data-atmosphere-frame",
    /\d+/,
  );
});

test("effects stop offscreen and resume without resetting their clock", async ({
  page,
}) => {
  const chapter = await enter(page);
  await seek(page, 0.9);
  await expect(chapter.locator("[data-ocean-rig]")).toHaveAttribute(
    "data-rig-frame",
    /\d+/,
  );
  const before = Number(await chapter.getAttribute("data-ocean-effect-time"));
  await page.evaluate(() => {
    const next = document.querySelector<HTMLElement>(
      "#the-king-of-the-cretaceous",
    )!;
    scrollTo({ top: next.offsetTop + innerHeight, behavior: "instant" });
  });
  await expect(chapter).toHaveAttribute("data-ocean-nature-running", "false");
  const stopped = Number(await chapter.getAttribute("data-ocean-effect-time"));
  await page.waitForTimeout(400);
  expect(Number(await chapter.getAttribute("data-ocean-effect-time"))).toBe(
    stopped,
  );
  await seek(page, 0.9);
  await expect(chapter).toHaveAttribute("data-ocean-nature-running", "true");
  await expect
    .poll(async () =>
      Number(await chapter.getAttribute("data-ocean-effect-time")),
    )
    .toBeGreaterThan(stopped);
  expect(stopped).toBeGreaterThanOrEqual(before);
  await expect(chapter.locator("canvas")).toHaveCount(3);
});

test("hidden tabs pause nature and resize keeps the same single rig", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const chapter = await enter(page);
  await seek(page, 0.9);
  await expect(
    chapter.locator('[data-ocean-layer="mosasaur"]'),
  ).toHaveAttribute("data-rig-ready", "true");
  const desktopWidth = await chapter
    .locator("[data-ocean-rig]")
    .evaluate((node) => (node as HTMLCanvasElement).width);
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(chapter).toHaveAttribute("data-ocean-nature-running", "false");
  const paused = await chapter.getAttribute("data-ocean-effect-time");
  await page.waitForTimeout(300);
  expect(await chapter.getAttribute("data-ocean-effect-time")).toBe(paused);
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "visible",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(chapter).toHaveAttribute("data-ocean-nature-running", "true");
  await page.setViewportSize({ width: 390, height: 844 });
  await seek(page, 0.9);
  await expect
    .poll(async () =>
      chapter
        .locator("[data-ocean-rig]")
        .evaluate((node) => (node as HTMLCanvasElement).width),
    )
    .toBeLessThan(desktopWidth);
  await expect(chapter.locator("[data-ocean-animal]")).toHaveCount(1);
  await expect(chapter.locator("canvas")).toHaveCount(3);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
});

test("live Quality and Motion changes restore one rig without resetting ocean time", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const chapter = await enter(page);
  await seek(page, 0.9);
  const animal = chapter.locator('[data-ocean-layer="mosasaur"]');
  await expect(animal).toHaveAttribute("data-rig-active", "true");
  const initialTime = Number(
    await chapter.getAttribute("data-ocean-effect-time"),
  );
  const openSettings = () =>
    page.getByRole("button", { name: "Open settings" }).click();
  const closeSettings = () =>
    page.getByRole("button", { name: "Close" }).first().click();

  await openSettings();
  await page.getByRole("button", { name: "Full", exact: true }).click();
  await closeSettings();
  await seek(page, 0.9);
  await expect(animal).toHaveAttribute("data-rig-active", "true");
  await expect(animal).not.toHaveAttribute("data-rig-fallback", "true");
  const lightTime = Number(
    await chapter.getAttribute("data-ocean-effect-time"),
  );
  expect(lightTime).toBeGreaterThanOrEqual(initialTime);
  await expect(chapter.locator("canvas")).toHaveCount(3);

  await openSettings();
  await page.getByRole("button", { name: "On", exact: true }).click();
  await closeSettings();
  await seek(page, 0.9);
  await expect(animal).toHaveAttribute("data-rig-active", "false");
  const pausedTime = Number(
    await chapter.getAttribute("data-ocean-effect-time"),
  );
  await openSettings();
  await page.getByRole("button", { name: "Off", exact: true }).click();
  await closeSettings();
  await expect(animal).toHaveAttribute("data-rig-active", "true");
  await expect(animal).not.toHaveAttribute("data-rig-fallback", "true");
  expect(
    Number(await chapter.getAttribute("data-ocean-effect-time")),
  ).toBeGreaterThanOrEqual(pausedTime);
  await expect(chapter.locator("canvas")).toHaveCount(3);
});
