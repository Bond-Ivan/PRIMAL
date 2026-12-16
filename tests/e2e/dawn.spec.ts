import { expect, test } from "./ready";

test("Dawn progresses, reverses, responds to pointer and restores Field Note focus", async ({
  page,
  browserName,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const section = page.locator("#dawn-of-titans");
  await expect(section).toHaveAttribute("data-motion", "enabled");
  await expect(
    section.locator('[data-layer="sauropod-hero"] img'),
  ).toBeVisible();
  await expect.poll(() => section.locator("img").count()).toBe(21);
  await expect(section.locator('[data-layer="vignette"]')).toHaveCount(0);
  await expect(section).toHaveAttribute("data-timeline-ready", "true");
  await page.getByRole("button", { name: /begin expedition/i }).click();
  await expect
    .poll(async () => Number(await section.getAttribute("data-progress")))
    .toBeGreaterThan(35);
  await page.mouse.move(720, 450);
  await page.mouse.wheel(0, 500);
  await expect
    .poll(async () => Number(await section.getAttribute("data-progress")))
    .toBeGreaterThan(70);
  await expect(section).toHaveAttribute(
    "data-phase",
    /Meet the Giant|Dawn of Titans/,
  );
  const cameraScale = await section.evaluate((node) => {
    const world = node.querySelector('[data-scroll-layer="world-camera"]');
    return new DOMMatrix(getComputedStyle(world!).transform).a;
  });
  expect(cameraScale).toBeGreaterThan(1.44);
  expect(cameraScale).toBeLessThan(1.47);
  const trigger = page.getByRole("button", { name: /field note/i });
  await expect(trigger).toBeVisible();
  await trigger.click();
  await expect(page.getByRole("dialog", { name: "Field Note" })).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Field Note" })).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await page.mouse.wheel(0, 1600);
  await expect(page.locator("#the-ancient-forest")).toBeInViewport();
  await page.mouse.wheel(0, -5000);
  await expect
    .poll(async () => Number(await section.getAttribute("data-progress")))
    .toBeLessThan(5);

  const images = await section.locator("img").evaluateAll((nodes) =>
    nodes.map((node) => ({
      src: (node as HTMLImageElement).currentSrc,
      loaded:
        (node as HTMLImageElement).complete &&
        (node as HTMLImageElement).naturalWidth > 0,
    })),
  );
  expect(images).toHaveLength(21);
  expect(images.filter((image) => !image.loaded)).toEqual([]);
  const grouped = await section.evaluate((node) => {
    const scrollParent = (id: string) =>
      node
        .querySelector(`[data-layer="${id}"]`)
        ?.closest("[data-scroll-layer]")
        ?.getAttribute("data-scroll-layer");
    return {
      valley: scrollParent("valley-base"),
      terrain: scrollParent("terrain-surface"),
      distant: scrollParent("sauropod-upright"),
      hero: scrollParent("sauropod-hero"),
      footDetail: node
        .querySelector('[data-world-detail="fern-rock-cluster"]')
        ?.closest("[data-scroll-layer]")
        ?.getAttribute("data-scroll-layer"),
      heroShadows: node.querySelectorAll('[data-layer="sauropod-hero"] span')
        .length,
      distantShadows: node.querySelectorAll(
        '[data-layer="sauropod-upright"] span',
      ).length,
    };
  });
  await expect(
    section.locator('[data-layer="s01-waterfall-cliff"]'),
  ).toHaveCount(0);
  await expect(
    section.locator('[data-layer="s01-near-riverbank"]'),
  ).toHaveCount(0);
  expect(grouped).toEqual({
    valley: "world-camera",
    terrain: "world-camera",
    distant: "world-camera",
    hero: "world-camera",
    footDetail: "world-camera",
    heroShadows: 4,
    distantShadows: 3,
  });
  const contacts = await section.evaluate((node) =>
    ["sauropod-hero", "sauropod-upright"].map((id) => {
      const figure = node.querySelector(`[data-layer="${id}"]`)!;
      const image = figure.querySelector("img")!.getBoundingClientRect();
      const shadows = Array.from(figure.querySelectorAll("span")).map(
        (shadow) => shadow.getBoundingClientRect(),
      );
      return {
        height: image.height,
        maxFootGap: Math.max(
          ...shadows.map((shadow) => Math.abs(shadow.bottom - image.bottom)),
        ),
      };
    }),
  );
  for (const contact of contacts) {
    expect(contact.maxFootGap).toBeLessThan(contact.height * 0.08);
  }
  const [base, tree, right] = await Promise.all([
    section.locator('[data-pointer-layer="world-camera"]'),
    section.locator('[data-pointer-layer="tree-massive"]'),
    section.locator('[data-pointer-layer="foreground-right"]'),
  ]);
  await page.mouse.move(70, 80);
  await page.waitForTimeout(550);
  const before = await Promise.all([
    base.evaluate((node) => getComputedStyle(node).transform),
    tree.evaluate((node) => getComputedStyle(node).transform),
    right.evaluate((node) => getComputedStyle(node).transform),
  ]);
  await page.mouse.move(1370, 820);
  await page.waitForTimeout(550);
  const after = await Promise.all([
    base.evaluate((node) => getComputedStyle(node).transform),
    tree.evaluate((node) => getComputedStyle(node).transform),
    right.evaluate((node) => getComputedStyle(node).transform),
  ]);
  if (browserName === "chromium" || browserName === "webkit") {
    expect(after[0]).not.toBe(before[0]);
    expect(after[1]).not.toBe(before[1]);
    expect(after[2]).not.toBe(before[2]);
    expect(after[0]).not.toBe(after[1]);
  }
  expect(errors).toEqual([]);
});

test("responsive scene, persisted motion setting and routes", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const width of [320, 390, 768, 1024, 1440, 1920, 2560, 3840]) {
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect.poll(() => page.locator("#dawn-of-titans img").count()).toBe(21);
  await expect(page.locator("#dawn-of-titans")).toHaveAttribute(
    "data-timeline-ready",
    "true",
  );
  await page.locator("#dawn-of-titans").evaluate((node) => {
    const scene = node as HTMLElement;
    window.scrollTo(
      0,
      scene.offsetTop + (scene.offsetHeight - innerHeight) * 0.55,
    );
  });
  await expect
    .poll(async () =>
      Number(
        await page.locator("#dawn-of-titans").getAttribute("data-progress"),
      ),
    )
    .toBeGreaterThan(40);
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "On", exact: true }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.locator("#dawn-of-titans")).toHaveAttribute(
    "data-motion",
    "off",
  );
  await expect(page.locator("#dawn-of-titans")).toBeInViewport();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("#dawn-of-titans")).toHaveAttribute(
    "data-motion",
    "off",
  );
  await expect(page.getByRole("button", { name: /field note/i })).toBeVisible();
  await page.goto("/archive", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: /Prehistoric Archive/i }),
  ).toBeVisible();
  await page.goto("/about", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: /the world before us/i }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("titles transition separately and the giant stays in mobile and tablet frames", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const section = page.locator("#dawn-of-titans");
  await expect(section).toHaveAttribute("data-timeline-ready", "true");
  const at = async (progress: number) => {
    await section.evaluate((node, value) => {
      window.scrollTo(
        0,
        (node as HTMLElement).offsetTop +
          ((node as HTMLElement).offsetHeight - window.innerHeight) * value,
      );
    }, progress);
    await expect
      .poll(async () => Number(await section.getAttribute("data-progress")))
      .toBeGreaterThan(progress * 100 - 2);
    await page.waitForTimeout(1300);
  };
  const opacity = (selector: string) =>
    section
      .locator(selector)
      .evaluate((node) => Number(getComputedStyle(node).opacity));

  await at(0.36);
  expect(await opacity("[data-chapter-copy]")).toBe(0);
  await at(0.42);
  expect(await opacity("[data-hero-copy]")).toBe(0);
  expect(await opacity("[data-chapter-copy]")).toBe(0);
  await at(0.5);
  expect(await opacity("[data-hero-copy]")).toBe(0);
  await at(0.75);
  expect(Number(await section.getAttribute("data-camera-zoom"))).toBeCloseTo(
    1.276,
    2,
  );
  const giant = await section
    .locator('[data-layer="sauropod-hero"] img')
    .boundingBox();
  expect(giant).not.toBeNull();
  expect(giant!.x).toBeLessThan(390 * 0.35);
  expect(giant!.x + giant!.width).toBeGreaterThan(390 * 0.75);
  await page.setViewportSize({ width: 320, height: 844 });
  await at(0.75);
  const narrowGiant = await section
    .locator('[data-layer="sauropod-hero"] img')
    .boundingBox();
  const narrowBase = await section
    .locator('[data-layer="terrain-surface"]')
    .boundingBox();
  expect(narrowGiant).not.toBeNull();
  expect(narrowBase).not.toBeNull();
  expect(narrowGiant!.x).toBeLessThan(320 * 0.35);
  expect(narrowGiant!.x + narrowGiant!.width).toBeGreaterThan(320 * 0.75);
  expect(narrowBase!.x).toBeLessThanOrEqual(0);
  expect(narrowBase!.x + narrowBase!.width).toBeGreaterThanOrEqual(320);
  for (const width of [768, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await at(0.75);
    await expect
      .poll(async () => {
        await section.evaluate((node) => {
          const scene = node as HTMLElement;
          window.scrollTo(
            0,
            scene.offsetTop + (scene.offsetHeight - innerHeight) * 0.75,
          );
        });
        return Math.abs(
          Number(await section.getAttribute("data-camera-zoom")) - 1.455,
        );
      })
      .toBeLessThan(0.005);
    expect(Number(await section.getAttribute("data-camera-zoom"))).toBeCloseTo(
      1.455,
      2,
    );
    const tabletGiant = await section
      .locator('[data-layer="sauropod-hero"] img')
      .boundingBox();
    const tabletBase = await section
      .locator('[data-layer="valley-base"]')
      .boundingBox();
    expect(tabletGiant).not.toBeNull();
    expect(tabletBase).not.toBeNull();
    expect(tabletGiant!.x).toBeLessThan(width * 0.35);
    expect(tabletGiant!.x + tabletGiant!.width).toBeGreaterThan(width * 0.75);
    expect(tabletBase!.x).toBeLessThanOrEqual(0);
    expect(tabletBase!.x + tabletBase!.width).toBeGreaterThanOrEqual(width);
  }
});

test("camera keeps animals, contact shadows and surface detail in one space", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const scene = page.locator("#dawn-of-titans");
  await expect(scene).toHaveAttribute("data-timeline-ready", "true");
  const sample = async (progress: number) => {
    await scene.evaluate((node, value) => {
      window.scrollTo(
        0,
        (node as HTMLElement).offsetTop +
          ((node as HTMLElement).offsetHeight - innerHeight) * value,
      );
    }, progress);
    await page.waitForTimeout(1200);
    return scene.evaluate((node) => {
      const image = (selector: string) =>
        node.querySelector<HTMLImageElement>(selector)!.getBoundingClientRect();
      const base = image('[data-layer="terrain-surface"] img');
      const heroElement = node.querySelector<HTMLImageElement>(
        '[data-layer="sauropod-hero"] img',
      )!;
      const hero = heroElement.getBoundingClientRect();
      const distant = image('[data-layer="sauropod-upright"] img');
      const detail = image('[data-world-detail="fern-rock-cluster"] img');
      const foot = node
        .querySelector('[data-layer="sauropod-hero"] span:nth-child(4)')!
        .getBoundingClientRect();
      return {
        zoom: Number((node as HTMLElement).dataset.cameraZoom),
        heroToGround: hero.width / base.width,
        distantToGround: distant.width / base.width,
        detailToGround: detail.width / base.width,
        footToDetailX: (foot.x + foot.width / 2 - detail.x) / base.width,
        footToDetailY: (foot.bottom - detail.y) / base.height,
        shadowGap: Math.abs(foot.bottom - hero.bottom) / hero.height,
        heroLocal: getComputedStyle(
          heroElement.closest('[data-layer="sauropod-hero"]')!,
        ).transform,
      };
    });
  };
  const first = await sample(0);
  const forward = [];
  for (const progress of [0.25, 0.5, 0.75, 0.9]) {
    forward.push(await sample(progress));
  }
  const reverse = await sample(0.25);
  expect(forward[2].zoom).toBeGreaterThan(1.44);
  expect(forward[2].zoom).toBeLessThan(1.47);
  for (const frame of [...forward, reverse]) {
    for (const key of [
      "heroToGround",
      "distantToGround",
      "detailToGround",
      "footToDetailX",
      "footToDetailY",
    ] as const) {
      expect(Math.abs(frame[key] - first[key])).toBeLessThan(0.002);
    }
    expect(frame.shadowGap).toBeLessThan(0.08);
    expect(frame.heroLocal).toBe(first.heroLocal);
  }
});

test("Quality light and reduced motion keep the static scene usable", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const scene = page.locator("#dawn-of-titans");
  await expect(scene).toHaveAttribute("data-timeline-ready", "true");
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "Light", exact: true }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(scene).toHaveAttribute("data-motion", "off");
  await expect(scene.locator("canvas[data-ambient-active]")).toHaveAttribute(
    "data-ambient-active",
    "false",
  );
  await expect(page.getByRole("button", { name: /field note/i })).toBeVisible();
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "Full", exact: true }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(scene).toHaveAttribute("data-motion", "enabled");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(scene).toHaveAttribute("data-motion", "off");
  await expect(page.getByRole("button", { name: /field note/i })).toBeVisible();
});

test("static first screen separates its introduction, chapter title and controls", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#dawn-of-titans")).toHaveAttribute(
      "data-motion",
      "off",
    );
    const positions = await page.evaluate(() => {
      const rect = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect();
      return {
        beginBottom: rect("[data-hero-copy] button").bottom,
        chapterTop: rect("[data-chapter-copy]").top,
        chapterBottom: rect("[data-chapter-copy]").bottom,
        actionsTop: rect("[data-exploration-actions]").top,
      };
    });
    expect(positions.chapterTop).toBeGreaterThanOrEqual(positions.beginBottom);
    expect(positions.actionsTop).toBeGreaterThanOrEqual(
      positions.chapterBottom,
    );
  }
});

test("living water and foliage run at rest and stop with the scene", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const scene = page.locator("#dawn-of-titans");
  const canvas = scene.locator("canvas[data-ambient-active]");
  await expect(canvas).toHaveAttribute("data-ambient-active", "true");
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-ambient-frames")))
    .toBeGreaterThan(5);
  await expect
    .poll(async () =>
      canvas.evaluate((node) => {
        const data = (node as HTMLElement).dataset;
        return Math.min(Number(data.flowPixels), Number(data.sprayPixels));
      }),
    )
    .toBeGreaterThan(1000);
  const signature = () =>
    canvas.evaluate((node) => {
      const element = node as HTMLCanvasElement;
      const pixels = element
        .getContext("2d")!
        .getImageData(0, 0, element.width, element.height).data;
      let sum = 0;
      for (let index = 0; index < pixels.length; index += 37) {
        sum = (sum + pixels[index] * ((index % 13) + 1)) % 1_000_000_007;
      }
      return sum;
    });
  const first = await signature();
  const fern = scene.locator('[data-micro-layer="fern-left"]');
  expect(
    await scene
      .locator('[data-micro-layer="tree-massive"]')
      .evaluate((node) => getComputedStyle(node).animationName),
  ).toBe("none");
  const initialTransform = await fern.evaluate(
    (node) => getComputedStyle(node).transform,
  );
  await page.waitForTimeout(1000);
  expect(await signature()).not.toBe(first);
  expect(
    await fern.evaluate((node) => getComputedStyle(node).transform),
  ).not.toBe(initialTransform);

  await page.evaluate(() => {
    const next = document.querySelector<HTMLElement>("#the-ancient-forest")!;
    window.scrollTo(0, window.scrollY + next.getBoundingClientRect().top + 400);
  });
  await expect(canvas).toHaveAttribute("data-ambient-active", "false");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(canvas).toHaveAttribute("data-ambient-active", "true");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(canvas).toHaveAttribute("data-ambient-active", "false");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => false,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(canvas).toHaveAttribute("data-ambient-active", "true");
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "On", exact: true }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(canvas).toHaveAttribute("data-ambient-active", "false");
  expect(
    await fern.evaluate((node) => getComputedStyle(node).animationName),
  ).toBe("none");
});

test("V2 depth responds by distance while the terrain and both animals stay grounded", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const scene = page.locator("#dawn-of-titans");
  await expect(scene.locator('[data-layer="terrain-surface"]')).toHaveClass(
    /depthReady/,
  );
  const offsets = async () =>
    scene.evaluate((node) => {
      const names = ["sky", "distant", "right", "world-camera", "side", "fern"];
      return names.map((name) => {
        const element = node.querySelector(
          `[data-pointer-layer="${name === "world-camera" ? name : `v2-${name}`}"]`,
        )!;
        return new DOMMatrix(getComputedStyle(element).transform).m41;
      });
    });
  await page.mouse.move(70, 450);
  await page.waitForTimeout(750);
  const left = await offsets();
  await page.mouse.move(1370, 450);
  await page.waitForTimeout(750);
  const right = await offsets();
  const travel = right.map((value, index) => Math.abs(value - left[index]));
  for (let index = 1; index <= 3; index++) {
    expect(travel[index]).toBeGreaterThan(travel[index - 1]);
  }
  // Edge-anchored plants use an outward-only range, so their pixel travel is
  // smaller than the freely moving world while still growing by depth.
  expect(travel[4]).toBeGreaterThan(travel[2]);
  expect(travel[5]).toBeGreaterThan(travel[4]);
  const grounded = await scene.evaluate((node) =>
    ["terrain-surface", "sauropod-hero", "sauropod-upright"]
      .map((id) =>
        node
          .querySelector(`[data-layer="${id}"]`)
          ?.closest("[data-scroll-layer]")
          ?.getAttribute("data-scroll-layer"),
      )
      .every((name) => name === "world-camera"),
  );
  expect(grounded).toBe(true);
  await expect(
    scene.locator('[data-layer="s01-waterfall-flow-mask"]'),
  ).toHaveCount(0);
  await expect(
    scene.locator('[data-layer="s01-waterfall-mist-mask"]'),
  ).toHaveCount(0);
});

test("Dawn corner foliage stays attached to both lower edges during pointer motion", async ({
  page,
}) => {
  for (const { width, height } of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const scene = page.locator("#dawn-of-titans");
    await expect(scene.locator('[data-layer="terrain-surface"]')).toHaveClass(
      /depthReady/,
    );
    await expect(scene).toHaveAttribute("data-motion", "enabled");
    const sample = async (x: number, y: number) => {
      await page.mouse.move(x, y);
      await page.waitForTimeout(750);
      return scene.evaluate((node) =>
        ["fern-left", "foreground-right", "v2-fern", "v2-side"].map((name) => {
          const element = node.querySelector(`[data-pointer-layer="${name}"]`)!;
          const matrix = new DOMMatrix(getComputedStyle(element).transform);
          return { name, x: matrix.m41, y: matrix.m42 };
        }),
      );
    };
    const poses = [
      await sample(10, 120),
      await sample(width - 10, 120),
      await sample(10, height - 10),
      await sample(width - 10, height - 10),
    ];
    for (const pose of poses) {
      for (const layer of pose) {
        const outward =
          layer.name === "fern-left" || layer.name === "v2-fern"
            ? layer.x <= 0
            : layer.x >= 0;
        expect(outward, `${width}px: ${layer.name} moved inward`).toBe(true);
        expect(
          layer.y,
          `${width}px: ${layer.name} lifted off bottom`,
        ).toBeGreaterThanOrEqual(0);
      }
    }
    for (let index = 0; index < poses[0].length; index++) {
      expect(poses[1][index].x - poses[0][index].x).toBeGreaterThan(5);
    }
  }
});
