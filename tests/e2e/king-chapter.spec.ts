import { expect, test, type Page } from "./ready";

const slug = "the-king-of-the-cretaceous";

async function enter(page: Page) {
  await page.goto(`/#${slug}`, { waitUntil: "domcontentloaded" });
  const scene = page.locator('[data-scene="06"]');
  await expect(scene).toHaveAttribute("data-ready", "true", { timeout: 30000 });
  return scene;
}

async function seek(page: Page, progress: number) {
  const scene = page.locator('[data-scene="06"]');
  await page.evaluate((value) => {
    const section = document.querySelector<HTMLElement>('[data-scene="06"]')!;
    scrollTo({
      top: section.offsetTop + (section.offsetHeight - innerHeight) * value,
      behavior: "instant",
    });
  }, progress);
  await expect
    .poll(async () =>
      Math.abs(
        Number(await scene.getAttribute("data-king-progress")) / 100 - progress,
      ),
    )
    .toBeLessThan(0.0007);
}

async function changedRenderedPixels(
  page: Page,
  first: Buffer,
  second: Buffer,
) {
  return page.evaluate(
    async ([a, b]) => {
      async function pixels(base64: string) {
        const image = new Image();
        image.src = `data:image/png;base64,${base64}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d")!;
        context.drawImage(image, 0, 0);
        return context.getImageData(0, 0, canvas.width, canvas.height).data;
      }
      const left = await pixels(a);
      const right = await pixels(b);
      if (left.length !== right.length) return Infinity;
      let changed = 0;
      for (let index = 0; index < left.length; index += 4) {
        if (
          left[index] !== right[index] ||
          left[index + 1] !== right[index + 1] ||
          left[index + 2] !== right[index + 2] ||
          left[index + 3] !== right[index + 3]
        )
          changed++;
      }
      return changed;
    },
    [first.toString("base64"), second.toString("base64")],
  );
}

test("Chapter 06 uses three reversible scenes and one visible animal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  await expect(page.locator("main > section[id]")).toHaveCount(6);
  for (const [progress, phase, shot, title] of [
    [0, "valley", "intro", "The King of the Cretaceous"],
    [0.5, "encounter", "closeup", "The Predator Revealed"],
    [1, "king", "full", "The Last King"],
    [0.5, "encounter", "closeup", "The Predator Revealed"],
    [0, "valley", "intro", "The King of the Cretaceous"],
  ] as const) {
    await seek(page, progress);
    await expect(scene).toHaveAttribute("data-king-phase", phase);
    await expect(scene).toHaveAttribute("data-king-shot", shot);
    await expect(scene.getByRole("heading", { name: title })).toBeVisible();
    await expect(scene.locator('[data-king-layer="master"]')).toHaveAttribute(
      "data-king-visible",
      String(shot === "full"),
    );
    await expect(scene.locator('[data-king-layer="closeup"]')).toHaveAttribute(
      "data-king-visible",
      String(shot === "closeup"),
    );
  }
  await page.locator("#into-the-depths").scrollIntoViewIfNeeded();
  await expect(page.locator("#into-the-depths")).toBeInViewport();
  await page.locator(`#${slug}`).scrollIntoViewIfNeeded();
  await expect(scene).toBeInViewport();
});

test("the real rock hides both shot changes in rendered pixels", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  const world = scene.locator("[data-king-world]");
  await page.addStyleTag({
    content:
      "header { display: none !important; } [data-king-copy] { visibility: hidden !important; }",
  });
  for (const cut of [0.325, 0.67]) {
    for (const x of [90, 1350]) {
      await page.mouse.move(x, 450);
      await seek(page, cut - 0.002);
      await expect(scene).toHaveAttribute("data-king-covered", "true");
      await expect(scene).toHaveAttribute("data-king-pointer-x", "0.000");
      const before = await world.screenshot();
      await seek(page, cut + 0.002);
      await expect(scene).toHaveAttribute("data-king-covered", "true");
      const after = await world.screenshot();
      expect(
        await changedRenderedPixels(page, before, after),
      ).toBeLessThanOrEqual(8);
    }
  }
});

test("depth planes move separately while smoke and contact shadows stay registered", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  const geometry = async () =>
    scene.evaluate((section) => {
      const layer = (id: string) =>
        section.querySelector<HTMLImageElement>(`[data-king-layer="${id}"]`)!;
      const rect = (id: string) => layer(id).getBoundingClientRect();
      const volcano = rect("volcano");
      const smoke = rect("smoke");
      const master = rect("master");
      const viewport = section
        .querySelector("[data-king-viewport]")!
        .getBoundingClientRect();
      const vent = [
        volcano.left + (volcano.width * 937.5) / 1717,
        volcano.top + (volcano.height * 265.5) / 916,
      ];
      const plume = [
        smoke.left + (smoke.width * 603.5) / 1342,
        smoke.top + (smoke.height * 1578.5) / 1648,
      ];
      const feet = [
        [540, 884],
        [680, 892],
        [1210, 897],
        [1320, 905],
        [1460, 894],
      ].map(([x, y]) => [
        master.left + (master.width * x) / 2106 - viewport.left,
        master.top + (master.height * y) / 1014 - viewport.top,
      ]);
      const shadow = [
        ...section.querySelectorAll<SVGEllipseElement>(
          "ellipse[data-king-shadow]",
        ),
      ]
        .filter((_, index) => [2, 3, 5, 6, 7].includes(index))
        .map((node) => [
          Number(node.getAttribute("cx")),
          Number(node.getAttribute("cy")),
        ]);
      return {
        baseX: rect("base").x,
        fernX: rect("ferns").x,
        ventGap: Math.hypot(vent[0] - plume[0], vent[1] - plume[1]),
        feet,
        shadow,
      };
    });
  await seek(page, 0);
  const start = await geometry();
  await seek(page, 0.5);
  const middle = await geometry();
  await seek(page, 1);
  const end = await geometry();
  // The cinematic zoom also moves the base, so compare distinct travel rather
  // than assuming a fixed ratio between two full-frame positions.
  expect(
    Math.abs(middle.fernX - start.fernX - (middle.baseX - start.baseX)),
  ).toBeGreaterThan(10);
  for (const sample of [start, middle, end]) {
    expect(sample.ventGap).toBeLessThan(1.5);
    sample.feet.forEach(([x, y], index) =>
      expect(
        Math.hypot(x - sample.shadow[index][0], y - sample.shadow[index][1]),
      ).toBeLessThan(2),
    );
  }
});

test("pointer parallax moves rendered depth planes while midground stays on terrain", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  const world = scene.locator("[data-king-world]");
  const positions = () =>
    scene.evaluate((section) => {
      const x = (id: string) =>
        section
          .querySelector(`[data-king-layer="${id}"]`)!
          .getBoundingClientRect().x;
      return {
        base: x("base"),
        mid: x("mid"),
        volcano: x("volcano"),
        smoke: x("smoke"),
        ferns: x("ferns"),
        tree: x("tree"),
        reveal: x("reveal"),
      };
    });
  let groundOffset: number | undefined;
  for (const progress of [0, 0.5, 1, 0.5, 0]) {
    await seek(page, progress);
    await page.mouse.move(90, 450);
    await expect
      .poll(async () => Number(await scene.getAttribute("data-king-pointer-x")))
      .toBeLessThan(-0.85);
    const left = await positions();
    const leftPixels = await world.screenshot();
    await page.mouse.move(1350, 450);
    await expect
      .poll(async () => Number(await scene.getAttribute("data-king-pointer-x")))
      .toBeGreaterThan(0.85);
    const right = await positions();
    const rightPixels = await world.screenshot();
    const baseShift = right.base - left.base;
    expect(baseShift).toBeGreaterThan(15);
    expect(right.mid - left.mid).toBeCloseTo(baseShift, 1);
    expect(right.smoke - left.smoke).toBeCloseTo(
      right.volcano - left.volcano,
      1,
    );
    expect(right.tree - left.tree).toBeGreaterThan(baseShift * 2);
    expect(right.ferns - left.ferns).toBeGreaterThan(baseShift * 4);
    expect(right.reveal - left.reveal).toBeGreaterThan(baseShift * 5);
    expect(
      await changedRenderedPixels(page, leftPixels, rightPixels),
    ).toBeGreaterThan(10000);
    const offset = right.mid - right.base;
    if (groundOffset !== undefined) expect(offset).toBeCloseTo(groundOffset, 1);
    groundOffset = offset;
  }
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect
    .poll(async () => Number(await scene.getAttribute("data-king-pointer-x")))
    .toBe(0);
});

test("seven target viewports retain the full-resolution scene without overflow", async ({
  page,
}) => {
  const scene = await enter(page);
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1600, 900],
    [1280, 720],
    [1024, 768],
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(() =>
        scene.evaluate((section) => {
          const viewport = section.querySelector("[data-king-viewport]")!;
          return [viewport.clientWidth, viewport.clientHeight].join("x");
        }),
      )
      .toBe(`${width}x${height}`);
    for (const progress of [0, 0.5, 1]) {
      await seek(page, progress);
      const result = await scene.evaluate((section) => {
        const viewport = section
          .querySelector("[data-king-viewport]")!
          .getBoundingClientRect();
        const base = section.querySelector<HTMLImageElement>(
          '[data-king-layer="base"]',
        )!;
        const bounds = base.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          width: base.naturalWidth,
          covers:
            bounds.left <= viewport.left + 1 &&
            bounds.top <= viewport.top + 1 &&
            bounds.right >= viewport.right - 1 &&
            bounds.bottom >= viewport.bottom - 1,
        };
      });
      expect(result.overflow).toBeLessThanOrEqual(1);
      expect(result.width).toBe(1672);
      await expect
        .poll(() =>
          scene.evaluate((section) => {
            const viewport = section
              .querySelector("[data-king-viewport]")!
              .getBoundingClientRect();
            const bounds = section
              .querySelector('[data-king-layer="base"]')!
              .getBoundingClientRect();
            return (
              bounds.left <= viewport.left + 1 &&
              bounds.top <= viewport.top + 1 &&
              bounds.right >= viewport.right - 1 &&
              bounds.bottom >= viewport.bottom - 1
            );
          }),
        )
        .toBe(true);
    }
  }
});

test("reduced motion keeps the three scroll compositions available", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  const scene = await enter(page);
  await page.mouse.move(350, 420);
  await expect(scene).toHaveAttribute("data-king-pointer-x", "0.000");
  for (const [progress, shot] of [
    [0, "intro"],
    [0.5, "closeup"],
    [1, "full"],
  ] as const) {
    await seek(page, progress);
    await expect(scene).toHaveAttribute("data-king-shot", shot);
  }
});
