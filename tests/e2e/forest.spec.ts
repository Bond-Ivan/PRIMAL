import { test, expect, type Page } from "./ready";

// The three retained forest panoramas share one chapter.
test.setTimeout(90_000);

async function enterForest(page: Page, progress: number) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  if (
    (await page.locator("#dawn-of-titans").getAttribute("data-motion")) ===
    "enabled"
  )
    await expect(page.locator("#dawn-of-titans")).toHaveAttribute(
      "data-timeline-ready",
      "true",
    );
  await page.waitForTimeout(400);
  await page.evaluate((p) => {
    const scene = document.querySelector<HTMLElement>('[data-scene="02"]')!;
    window.scrollTo(
      0,
      scene.offsetTop + (scene.offsetHeight - innerHeight) * p,
    );
  }, progress);
  const scene = page.locator('[data-scene="02"]');
  await expect
    .poll(async () => Number(await scene.getAttribute("data-progress")))
    .toBeGreaterThan(progress * 100 - 2);
  return scene;
}

test("phase action lands beyond the opaque forest cut", async ({ page }) => {
  const scene = await enterForest(page, 0.1);
  for (let next = 2; next <= 3; next++) {
    await scene.getByRole("button", { name: /SCROLL TO EXPLORE/ }).click();
    await expect(scene).toHaveAttribute("data-phase-index", String(next));
    await expect
      .poll(() =>
        scene.evaluate((element: HTMLElement) =>
          Number(element.style.getPropertyValue("--curtain-opacity")),
        ),
      )
      .toBeLessThan(0.05);
    await expect(page.locator("[data-forest-panorama] img")).toHaveCount(1);
  }
});

test("three phases render one clear panorama and reverse without script errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const scene = await enterForest(page, 0.1);
  for (const [index, progress] of [
    [1, 0.1],
    [2, 0.52],
    [3, 0.74],
    [3, 0.93],
    [2, 0.52],
    [1, 0.1],
  ]) {
    await page.evaluate((p) => {
      const scene = document.querySelector<HTMLElement>('[data-scene="02"]')!;
      window.scrollTo(
        0,
        scene.offsetTop + (scene.offsetHeight - innerHeight) * p,
      );
    }, progress);
    await expect(scene).toHaveAttribute("data-phase-index", String(index));
    await expect(page.locator("[data-forest-panorama] img")).toHaveCount(1);
    await expect
      .poll(() =>
        page
          .locator("[data-forest-panorama] img")
          .evaluate((img) => (img as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(1000);
  }
  expect(errors).toEqual([]);
});

test("each visible forest watercourse has a masked active surface", async ({
  page,
}) => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    const scene = await enterForest(page, 0.1);
    for (const [waterPhase, progress] of [
      ["footprints", 0.1],
      ["clearing", 0.52],
      ["stream", 0.74],
    ] as const) {
      await page.evaluate((p) => {
        const node = document.querySelector<HTMLElement>('[data-scene="02"]')!;
        scrollTo(0, node.offsetTop + (node.offsetHeight - innerHeight) * p);
      }, progress);
      const water = scene.locator(`[data-forest-water="${waterPhase}"]`);
      await expect(water).toHaveAttribute("data-water-active", "true");
      await expect
        .poll(() =>
          water.evaluate((canvas: HTMLCanvasElement) => {
            const pixels = canvas
              .getContext("2d")!
              .getImageData(0, 0, canvas.width, canvas.height).data;
            let visible = 0;
            for (let index = 3; index < pixels.length; index += 4)
              if (pixels[index] > 4) visible++;
            return visible;
          }),
        )
        .toBeGreaterThan(2000);
      const changedWaterPixels = await water.evaluate(async (element) => {
        const canvas = element as HTMLCanvasElement;
        const context = canvas.getContext("2d")!;
        const before = context.getImageData(
          0,
          0,
          canvas.width,
          canvas.height,
        ).data;
        await new Promise((resolve) => setTimeout(resolve, 600));
        const after = context.getImageData(
          0,
          0,
          canvas.width,
          canvas.height,
        ).data;
        let changed = 0;
        for (let index = 0; index < before.length; index += 4) {
          if (before[index + 3] < 180 || after[index + 3] < 180) continue;
          const difference =
            Math.abs(before[index] - after[index]) +
            Math.abs(before[index + 1] - after[index + 1]) +
            Math.abs(before[index + 2] - after[index + 2]);
          if (difference > 45) changed++;
        }
        return changed;
      });
      expect(changedWaterPixels).toBeGreaterThan(300);
    }
    await page.evaluate(() => {
      const node = document.querySelector<HTMLElement>('[data-scene="02"]')!;
      scrollTo(0, node.offsetTop + (node.offsetHeight - innerHeight) * 0.93);
    });
    await expect(scene).toHaveAttribute("data-phase-index", "3");
    await expect(scene.locator('[data-forest-water="stream"]')).toHaveCount(1);
  }
});

test("notes, comparison, journal and lens remain usable on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const scene = await enterForest(page, 0.52);
  await page.waitForTimeout(450);
  const before = await page.evaluate(() => scrollY);
  await page.getByRole("button", { name: /FIELD NOTES/ }).click();
  const dialog = page.getByRole("dialog", { name: "Field Note" });
  await expect(dialog).toBeVisible();
  await expect(
    dialog.locator('[data-note-id="forest-dryosaurus-speed"]'),
  ).toBeVisible();
  await dialog.getByRole("button", { name: /Next/ }).click();
  await expect(
    dialog.locator('[data-note-id="forest-dryosaurus-diet"]'),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(
    4,
  );
  await page.getByRole("button", { name: /COMPARE SCALE/ }).click();
  const comparison = page.getByRole("dialog", { name: "Compare Scale" });
  await expect(comparison.locator('[data-scale-mode="human"]')).toBeVisible();
  await comparison.getByRole("button", { name: "Diplodocus" }).click();
  await expect(
    comparison.locator('[data-scale-mode="diplodocus"]'),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(comparison).toHaveCount(0);
  await page.getByRole("button", { name: /EXPEDITION JOURNAL/ }).click();
  const journal = page.getByRole("dialog", { name: "Expedition Journal" });
  await expect(journal.getByText("2 / 5")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(journal).toHaveCount(0);
  await page.evaluate(() => {
    const node = document.querySelector<HTMLElement>('[data-scene="02"]')!;
    window.scrollTo(
      0,
      node.offsetTop + (node.offsetHeight - innerHeight) * 0.74,
    );
  });
  await expect(scene).toHaveAttribute("data-phase-index", "3");
  await expect(page.locator('[data-hotspot="forest-glyptops"]')).toBeVisible();
  await expect(
    page.locator('[data-hotspot="forest-jurassic-flora"]'),
  ).toBeVisible();
  await page.getByRole("button", { name: /DISCOVERY LENS/ }).click();
  await expect(page.locator("[data-discovery-lens]")).toBeVisible();
  await page.getByRole("button", { name: /CLOSE LENS/ }).click();
  await expect(page.locator("[data-discovery-lens]")).toHaveCount(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("Motion off retains the three phase route and education", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({ motionEnabled: false, quality: "light" }),
    ),
  );
  const scene = await enterForest(page, 0.52);
  await expect(scene).toHaveAttribute("data-motion", "off");
  await expect(scene).toHaveAttribute("data-phase-index", "2");
  await expect(scene.locator('[data-forest-water="clearing"]')).toHaveAttribute(
    "data-water-active",
    "false",
  );
  await page.getByRole("button", { name: /FIELD NOTES/ }).click();
  await expect(page.getByRole("dialog", { name: "Field Note" })).toBeVisible();
});

test("idle camera and water obey pause and motion settings", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const scene = await enterForest(page, 0.74);
  const idle = scene.locator('[data-idle-camera="forest"]');
  const water = scene.locator('[data-forest-water="stream"]');
  await expect
    .poll(async () => Number(await idle.getAttribute("data-idle-frame")))
    .toBeGreaterThan(5);
  await expect
    .poll(async () => Number(await water.getAttribute("data-water-frames")))
    .toBeGreaterThan(5);
  await expect(page.locator("[data-flying-leaves]")).toHaveCount(1);
  await expect(page.locator("[data-flying-leaves]")).toHaveAttribute(
    "data-atmosphere-preset",
    "forest",
  );
  await page.getByRole("button", { name: /FIELD NOTES/ }).click();
  await expect(page.getByRole("dialog", { name: "Field Note" })).toBeVisible();
  const paused = await idle.getAttribute("style");
  await page.waitForTimeout(350);
  expect(await idle.getAttribute("style")).toBe(paused);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Field Note" })).toHaveCount(0);
  await expect(scene).toHaveAttribute("data-phase-index", "3");
  await expect(scene.locator("video")).toHaveCount(0);
});

test("responsive forest composition keeps the route and controls within the viewport", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await enterForest(page, 0.1);
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [402, 874],
    [440, 956],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
    [3840, 2160],
  ]) {
    await page.setViewportSize({ width, height });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(400);
    for (const [index, progress] of [
      [1, 0.1],
      [2, 0.52],
      [3, 0.74],
      [3, 0.93],
    ]) {
      await page.evaluate((p) => {
        const scene = document.querySelector<HTMLElement>('[data-scene="02"]')!;
        window.scrollTo(
          0,
          scene.offsetTop + (scene.offsetHeight - innerHeight) * p,
        );
      }, progress);
      await expect(page.locator('[data-scene="02"]')).toHaveAttribute(
        "data-phase-index",
        String(index),
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await expect(page.locator("[data-forest-panorama] img")).toHaveCount(1);
    }
  }
});

test("forest markers follow the shared camera while retaining fixed hit areas", async ({
  page,
}) => {
  const scene = await enterForest(page, 0.45);
  const marker = page.locator('[data-hotspot="forest-dryosaurus-speed"]');
  await expect(marker).toBeVisible();
  const first = await marker.boundingBox();
  await page.evaluate(() => {
    const node = document.querySelector<HTMLElement>('[data-scene="02"]')!;
    window.scrollTo(
      0,
      node.offsetTop + (node.offsetHeight - innerHeight) * 0.58,
    );
  });
  await expect(scene).toHaveAttribute("data-phase-index", "2");
  await expect
    .poll(async () => Number(await scene.getAttribute("data-progress")))
    .toBeGreaterThan(57);
  const second = await marker.boundingBox();
  expect(first).not.toBeNull();
  expect(second).not.toBeNull();
  expect(Math.abs(second!.width - first!.width)).toBeLessThan(1);
  expect(Math.abs(second!.height - first!.height)).toBeLessThan(1);
  expect(
    Math.abs(second!.x - first!.x) + Math.abs(second!.y - first!.y),
  ).toBeGreaterThan(4);
  await expect(page.locator('[data-hotspot="forest-glyptops"]')).toBeHidden();
  await page.evaluate(() => {
    const node = document.querySelector<HTMLElement>('[data-scene="02"]')!;
    window.scrollTo(
      0,
      node.offsetTop + (node.offsetHeight - innerHeight) * 0.75,
    );
  });
  await expect(scene).toHaveAttribute("data-phase-index", "3");
  await expect(marker).toBeHidden();
  await expect(page.locator('[data-hotspot="forest-glyptops"]')).toBeVisible();
});

test("markers stay on the described anatomy and flora across desktop and mobile", async ({
  page,
}) => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await enterForest(page, 0.52);
    for (const [id, object, xRange, yRange] of [
      ["forest-dryosaurus-speed", "dryosaurus", [0.36, 0.53], [0.6, 0.78]],
      ["forest-dryosaurus-diet", "dryosaurus", [0.06, 0.2], [0.1, 0.26]],
      ["forest-ornitholestes", "ornitholestes", [0.28, 0.48], [0.32, 0.52]],
    ] as const) {
      const marker = page.locator(`[data-hotspot="${id}"]`);
      await expect(marker).toBeVisible();
      const point = await page.evaluate(
        ({ id, object }) => {
          const marker = document.querySelector<HTMLElement>(
            `[data-hotspot="${id}"]`,
          )!;
          const image = document.querySelector<HTMLImageElement>(
            `[data-forest-object="${object}"] img`,
          )!;
          const dot = marker.getBoundingClientRect();
          const body = image.getBoundingClientRect();
          return {
            x: (dot.left + dot.width / 2 - body.left) / body.width,
            y: (dot.top + dot.height / 2 - body.top) / body.height,
          };
        },
        { id, object },
      );
      expect(point.x).toBeGreaterThan(xRange[0]);
      expect(point.x).toBeLessThan(xRange[1]);
      expect(point.y).toBeGreaterThan(yRange[0]);
      expect(point.y).toBeLessThan(yRange[1]);
    }
    await page.evaluate(() => {
      const scene = document.querySelector<HTMLElement>('[data-scene="02"]')!;
      scrollTo(0, scene.offsetTop + (scene.offsetHeight - innerHeight) * 0.74);
    });
    await expect(page.locator('[data-scene="02"]')).toHaveAttribute(
      "data-phase-index",
      "3",
    );
    const turtle = page.locator('[data-hotspot="forest-glyptops"]');
    const flora = page.locator('[data-hotspot="forest-jurassic-flora"]');
    await expect(turtle).toBeVisible();
    await expect(flora).toBeVisible();
    const positions = await page.evaluate(() => {
      const image = document
        .querySelector<HTMLImageElement>('[data-forest-object="glyptops"] img')!
        .getBoundingClientRect();
      const shell = document
        .querySelector<HTMLElement>('[data-hotspot="forest-glyptops"]')!
        .getBoundingClientRect();
      const plants = document
        .querySelector<HTMLElement>('[data-hotspot="forest-jurassic-flora"]')!
        .getBoundingClientRect();
      return {
        shellX: (shell.left + shell.width / 2 - image.left) / image.width,
        shellY: (shell.top + shell.height / 2 - image.top) / image.height,
        plantsX: (plants.left + plants.width / 2) / innerWidth,
        plantsY: (plants.top + plants.height / 2) / innerHeight,
      };
    });
    expect(positions.shellX).toBeGreaterThan(0.45);
    expect(positions.shellX).toBeLessThan(0.64);
    expect(positions.shellY).toBeGreaterThan(0.32);
    expect(positions.shellY).toBeLessThan(0.52);
    expect(positions.plantsX).toBeGreaterThan(0.65);
    expect(positions.plantsY).toBeLessThan(0.48);
  }
});

test("five percent forward and reverse scroll never exposes an unloaded active phase", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await enterForest(page, 0);
  for (const step of [
    ...Array.from({ length: 21 }, (_, index) => index),
    ...Array.from({ length: 20 }, (_, index) => 19 - index),
  ]) {
    await page.evaluate((progress) => {
      const scene = document.querySelector<HTMLElement>('[data-scene="02"]')!;
      scrollTo(
        0,
        scene.offsetTop + (scene.offsetHeight - innerHeight) * progress,
      );
    }, step / 20);
    const scene = page.locator('[data-scene="02"]');
    await expect
      .poll(async () => Number(await scene.getAttribute("data-progress")))
      .toBeCloseTo(step * 5, 0);
    await expect(scene.locator("[data-phase-ready]")).toHaveAttribute(
      "data-phase-ready",
      "true",
    );
    await expect
      .poll(() =>
        scene
          .locator("[data-forest-panorama] img")
          .evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(1000);
    const phase = Number(await scene.getAttribute("data-phase-index"));
    await expect(scene.locator("[data-forest-figure]")).toHaveCount(
      phase === 2 ? 2 : phase === 3 ? 1 : 0,
    );
    await expect(scene.locator("[data-forest-foreground]")).toHaveCount(0);
  }
});

test("forest camera and water animate only while the forest is active", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({ motionEnabled: true, quality: "full" }),
    ),
  );
  const scene = await enterForest(page, 0.1);
  await expect(scene.locator('[data-forest-water="footprints"]')).toHaveCount(
    1,
  );
  await page.mouse.move(4, 300);
  await page.waitForTimeout(400);
  const leftShift = await scene.evaluate((node) =>
    Number.parseFloat(node.style.getPropertyValue("--pointer-near-x")),
  );
  await page.mouse.move(1436, 700);
  await page.waitForTimeout(400);
  const rightShift = await scene.evaluate((node) =>
    Number.parseFloat(node.style.getPropertyValue("--pointer-near-x")),
  );
  expect(rightShift - leftShift).toBeGreaterThan(20);
  await page.evaluate(() => {
    const node = document.querySelector<HTMLElement>('[data-scene="02"]')!;
    scrollTo(0, node.offsetTop + (node.offsetHeight - innerHeight) * 0.74);
  });
  await expect(scene).toHaveAttribute("data-phase-index", "3");
  const water = scene.locator('[data-forest-water="stream"]');
  await expect
    .poll(async () => Number(await water.getAttribute("data-water-frames")))
    .toBeGreaterThan(5);
  await page.getByRole("button", { name: /FIELD NOTES/ }).click();
  await expect
    .poll(() => water.getAttribute("data-water-active"))
    .toBe("false");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Field Note" })).toHaveCount(0);
  await expect.poll(() => water.getAttribute("data-water-active")).toBe("true");
  await expect
    .poll(() =>
      scene
        .locator('[class*="streamGlints"]')
        .evaluate((node) => getComputedStyle(node).animationPlayState),
    )
    .toBe("running");
});
