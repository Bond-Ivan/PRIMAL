import { expect, test, type Page } from "./ready";

const chapterSelector = "#into-the-depths";

async function enter(page: Page) {
  await page.goto("/#into-the-depths", { waitUntil: "domcontentloaded" });
  const chapter = page.locator(chapterSelector);
  await expect(chapter).toHaveAttribute("data-ready", "true", {
    timeout: 15_000,
  });
  await expect(chapter.locator("[data-ocean-world]")).toHaveCount(1);
  return chapter;
}

async function seek(page: Page, progress: number) {
  await expect
    .poll(async () => {
      await page.evaluate((value) => {
        const chapter =
          document.querySelector<HTMLElement>("#into-the-depths")!;
        scrollTo({
          top: chapter.offsetTop + (chapter.offsetHeight - innerHeight) * value,
          behavior: "instant",
        });
      }, progress);
      await page.waitForTimeout(60);
      return Math.abs(
        Number(
          await page.locator(chapterSelector).getAttribute("data-progress"),
        ) -
          progress * 100,
      );
    })
    .toBeLessThan(2);
}

test("one ocean chapter reveals one animal through two reversible compositions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const chapter = await enter(page);
  await expect(page.locator("main > section[id]")).toHaveCount(6);
  await expect(page.locator("main > section#into-the-depths")).toHaveCount(1);
  await expect(chapter.locator("[data-ocean-animal]")).toHaveCount(1);
  await expect(chapter.locator("[data-ocean-layer]")).toHaveCount(8);
  await expect(chapter.locator("[data-ocean-viewport]")).toHaveCSS(
    "position",
    "sticky",
  );
  expect(
    (await chapter.locator("[data-chapter-indicator]").textContent())?.replace(
      /\D/g,
      "",
    ),
  ).toBe("0506");
  const heights = await chapter.evaluate((node) => ({
    scroll: node.getBoundingClientRect().height - innerHeight,
    viewport: node
      .querySelector("[data-ocean-viewport]")!
      .getBoundingClientRect().height,
  }));
  expect(heights.scroll).toBe(1980);
  expect(heights.viewport).toBe(900);

  const widths: number[] = [];
  for (const progress of [
    0, 0.2, 0.25, 0.5, 0.75, 0.9, 1, 0.75, 0.5, 0.25, 0,
  ]) {
    await seek(page, progress);
    const state = await chapter.evaluate((node) => {
      const animal = node.querySelector<HTMLElement>(
        '[data-ocean-layer="mosasaur"]',
      )!;
      const rect = node
        .querySelector("[data-ocean-viewport]")!
        .getBoundingClientRect();
      return {
        progress: Number(node.dataset.progress),
        beat: node.dataset.oceanBeat,
        scale: Number(animal.style.getPropertyValue("--ocean-scroll-scale")),
        world: !!node.querySelector("[data-ocean-world]"),
        top: rect.top,
        width: rect.width,
      };
    });
    expect(Math.abs(state.progress - progress * 100)).toBeLessThan(2);
    expect(state.world).toBe(true);
    expect(Math.abs(state.top)).toBeLessThan(2);
    expect(state.width).toBe(1440);
    widths.push(state.scale);
    if (progress === 0) expect(state.beat).toBe("ancient");
    if (progress === 0.5) expect(state.beat).toBe("approach");
    if (progress === 0.9) expect(state.beat).toBe("leviathan");
  }
  expect(widths[6]).toBeGreaterThan(widths[0] * 2);
  expect(Math.abs(widths[0] - widths[10])).toBeLessThan(0.01);
  expect(errors).toEqual([]);
});

test("responsive ocean covers ten viewports and has safe chapter boundaries", async ({
  page,
}) => {
  const chapter = await enter(page);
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
    [844, 390],
  ]) {
    await test.step(width + " × " + height, async () => {
      await page.setViewportSize({ width, height });
      for (const progress of [0, 0.5, 0.9]) {
        await seek(page, progress);
        const state = await chapter.evaluate((node) => {
          const viewport = node.querySelector<HTMLElement>(
            "[data-ocean-viewport]",
          )!;
          const base = node.querySelector<HTMLElement>(
            '[data-ocean-layer="base"] img',
          )!;
          const rect = viewport.getBoundingClientRect();
          const image = base.getBoundingClientRect();
          return {
            top: rect.top,
            width: rect.width,
            height: rect.height,
            overflow: document.documentElement.scrollWidth - innerWidth,
            baseWidth: image.width,
            baseHeight: image.height,
            animalCount: node.querySelectorAll("[data-ocean-animal]").length,
          };
        });
        expect(Math.abs(state.top)).toBeLessThan(2);
        expect(state.width).toBe(width);
        expect(state.height).toBe(height);
        expect(state.baseWidth).toBeGreaterThan(width);
        expect(state.baseHeight).toBeGreaterThan(height);
        expect(state.overflow).toBeLessThanOrEqual(1);
        expect(state.animalCount).toBe(1);
      }
    });
  }
  await page.evaluate(() => {
    const chapter = document.querySelector<HTMLElement>("#into-the-depths")!;
    scrollTo({
      top: chapter.offsetTop - innerHeight * 0.5,
      behavior: "instant",
    });
  });
  await expect(page.locator("#river-of-armor")).toBeVisible();
  await expect(chapter).toBeVisible();
  await page.evaluate(() => {
    const next = document.querySelector<HTMLElement>(
      "#the-king-of-the-cretaceous",
    )!;
    scrollTo({ top: next.offsetTop - innerHeight * 0.5, behavior: "instant" });
  });
  await expect(chapter).toBeVisible();
  await expect(page.locator("#the-king-of-the-cretaceous")).toBeVisible();
});

test("pointer depth is independent and preference gates preserve scroll composition", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const chapter = await enter(page);
  await seek(page, 0.9);
  await chapter.evaluate((node) =>
    node.setAttribute("data-ocean-disable-idle", ""),
  );
  const read = () =>
    chapter.evaluate((node) =>
      Object.fromEntries(
        ["base", "mosasaur", "midground", "rockLeft", "rockRight"].map((id) => {
          const layer = node.querySelector<HTMLElement>(
            '[data-ocean-layer="' + id + '"]',
          )!;
          return [
            id,
            Number.parseFloat(
              layer.style.getPropertyValue("--ocean-pointer-x"),
            ),
          ];
        }),
      ),
    );
  const move = (x: number) =>
    chapter.locator("[data-ocean-viewport]").evaluate((node, clientX) => {
      node.dispatchEvent(
        new PointerEvent("pointermove", {
          pointerType: "mouse",
          clientX,
          clientY: innerHeight / 2,
        }),
      );
    }, x);
  await move(30);
  await expect.poll(async () => (await read()).rockLeft).toBeLessThan(-90);
  const left = await read();
  await move(1410);
  await expect.poll(async () => (await read()).rockLeft).toBeGreaterThan(90);
  const right = await read();
  for (const id of ["base", "mosasaur", "midground", "rockLeft", "rockRight"])
    expect(right[id] - left[id]).toBeGreaterThan(0);
  expect(right.base - left.base).toBeLessThan(right.mosasaur - left.mosasaur);
  expect(right.mosasaur - left.mosasaur).toBeLessThan(
    right.midground - left.midground,
  );
  expect(right.midground - left.midground).toBeLessThan(
    right.rockLeft - left.rockLeft,
  );
  expect(
    Math.abs(
      right.rockLeft - left.rockLeft - (right.rockRight - left.rockRight),
    ),
  ).toBeLessThan(1);

  const vertical = (clientY: number) =>
    chapter.locator("[data-ocean-viewport]").evaluate((node, y) => {
      node.dispatchEvent(
        new PointerEvent("pointermove", {
          pointerType: "mouse",
          clientX: innerWidth / 2,
          clientY: y,
        }),
      );
    }, clientY);
  await vertical(30);
  await expect
    .poll(async () =>
      chapter
        .locator('[data-ocean-layer="rockLeft"]')
        .evaluate((node) =>
          Number.parseFloat(
            (node as HTMLElement).style.getPropertyValue("--ocean-pointer-y"),
          ),
        ),
    )
    .toBeLessThan(-30);
  await vertical(870);
  await expect
    .poll(async () =>
      chapter
        .locator('[data-ocean-layer="rockLeft"]')
        .evaluate((node) =>
          Number.parseFloat(
            (node as HTMLElement).style.getPropertyValue("--ocean-pointer-y"),
          ),
        ),
    )
    .toBeGreaterThan(30);

  await page.addInitScript(() =>
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({ motionEnabled: false, quality: "light" }),
    ),
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(chapter).toHaveAttribute("data-ready", "true");
  await seek(page, 0.9);
  await expect(chapter).toHaveAttribute("data-ocean-running", "false");
  await expect(chapter.locator("[data-ocean-animal]")).toHaveCount(1);
  await expect(chapter).toHaveAttribute("data-ocean-beat", "leviathan");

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
  await expect(chapter).toHaveAttribute("data-ocean-beat", "leviathan");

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
  await expect(chapter).toHaveAttribute("data-ocean-running", "false");
  await expect(chapter).toHaveAttribute("data-ocean-beat", "leviathan");
});

test("high pixel density keeps the final composition covered", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
  });
  const page = await context.newPage();
  const chapter = await enter(page);
  await seek(page, 0.9);
  expect(await page.evaluate(() => devicePixelRatio)).toBe(3);
  await expect(chapter.locator("[data-ocean-animal]")).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
  await context.close();
});
