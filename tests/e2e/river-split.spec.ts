import { expect, test, type Locator, type Page } from "@playwright/test";

async function enter(page: Page) {
  await page.goto("/#river-of-armor", { waitUntil: "domcontentloaded" });
  const chapter = page.locator('[data-scene="04"]');
  await expect(chapter).toHaveAttribute("data-ready", "true");
  await page.waitForTimeout(500); // Direct-hash restoration may still be settling.
  return chapter;
}

async function seek(page: Page, progress: number) {
  const chapter = page.locator('[data-scene="04"]');
  await expect
    .poll(async () => {
      await chapter.evaluate((node, target) => {
        const section = node as HTMLElement;
        scrollTo({
          top:
            section.offsetTop + (section.offsetHeight - innerHeight) * target,
          behavior: "instant",
        });
      }, progress);
      await page.waitForTimeout(50);
      return Math.abs(
        Number(await chapter.getAttribute("data-progress")) / 100 - progress,
      );
    })
    .toBeLessThan(0.003);
}

async function renderedColors(page: Page, points: Array<[number, number]>) {
  const png = (await page.screenshot()).toString("base64");
  return page.evaluate(
    async ({ png, points }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d")!;
      context.drawImage(image, 0, 0);
      return points.map(([x, y]) => {
        const pixels = context.getImageData(x - 5, y - 5, 11, 11).data;
        const channels = [0, 0, 0];
        for (let index = 0; index < pixels.length; index += 4) {
          for (let channel = 0; channel < 3; channel++)
            channels[channel] += pixels[index + channel];
        }
        return channels.map((value) => value / 121);
      });
    },
    { png, points },
  );
}

async function expectSinglePlate(split: Locator, shot: "between" | "beneath") {
  await expect(split).toHaveAttribute("data-split-shot", shot);
  const splitImage = split.locator("[data-split-image]");
  const deepScene = split.locator("[data-deep-image]");
  await expect(splitImage).toHaveJSProperty("complete", true);
  expect(
    await splitImage.evaluate((image: HTMLImageElement) => image.naturalWidth),
  ).toBeGreaterThan(0);
  await expect(deepScene.locator('[data-depth-layer="base"]')).toHaveJSProperty(
    "complete",
    true,
  );
  expect(
    await deepScene
      .locator('[data-depth-layer="base"]')
      .evaluate((image: HTMLImageElement) => image.naturalWidth),
  ).toBeGreaterThan(0);
  if (shot === "between") {
    await expect(splitImage).toHaveCSS("opacity", "1");
    await expect(splitImage).toHaveCSS("display", "block");
    await expect(split.locator("[data-split-rocks] img")).toHaveCount(3);
  } else {
    await expect(splitImage).toHaveCSS("display", "none");
    await expect(split.locator("[data-split-rocks]")).toHaveCSS(
      "display",
      "none",
    );
  }
  await expect(deepScene).toHaveCSS("opacity", shot === "beneath" ? "1" : "0");
  await expect(deepScene).toHaveCSS("display", "block");
}

test("the split frame shows land above water and the last frame is fully submerged", async ({
  page,
}) => {
  await page.setViewportSize({ width: 800, height: 760 });
  const chapter = await enter(page);
  await seek(page, 0.84);
  await expect(chapter).toHaveAttribute("data-chapter-copy", "between");
  await expectSinglePlate(chapter.locator("[data-split-level]"), "between");
  const [above, below] = await renderedColors(page, [
    [600, 180],
    [600, 520],
  ]);
  expect(above[0]).toBeGreaterThan(above[1] * 0.8);
  expect(below[1]).toBeGreaterThan(below[0] * 1.6);

  await seek(page, 0.97);
  await expect(chapter).toHaveAttribute("data-chapter-copy", "beneath");
  await expectSinglePlate(chapter.locator("[data-split-level]"), "beneath");
  const [deepTop] = await renderedColors(page, [[600, 180]]);
  expect(deepTop[1]).toBeGreaterThan(deepTop[0] * 1.4);
  expect(
    Number(
      await chapter
        .locator("[data-split-level]")
        .getAttribute("data-split-waterline-target"),
    ),
  ).toBeLessThanOrEqual(0);
});

test("one Chapter 04 descends through a registered moving waterline and reverses", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const chapter = await enter(page);
  await expect(page.locator("main > section#river-of-armor")).toHaveCount(1);
  await expect(chapter.locator("[data-river-viewport]")).toHaveCSS(
    "position",
    "sticky",
  );
  for (const [progress, copy, beat] of [
    [0.03, "river", "silent"],
    [0.18, "giants", "silent"],
    [0.34, "silent", "silent"],
    [0.44, "silent", "eyes"],
    [0.5, "predator", "predator"],
    [0.57, "predator", "approach"],
    [0.64, "jaws", "jaws"],
  ] as const) {
    await seek(page, progress);
    await expect(chapter).toHaveAttribute("data-chapter-copy", copy);
    if (progress >= 0.34)
      await expect(
        chapter.locator("[data-scene='04-crocodilian']"),
      ).toHaveAttribute("data-croc-beat", beat);
  }
  await expect(
    chapter.getByRole("heading", { name: "Jaws of the Ancient World" }),
  ).toBeVisible();
  await seek(page, 0.75);
  await expect(
    chapter.getByRole("heading", { name: "Between Two Worlds" }),
  ).toBeVisible();
  const split = chapter.locator("[data-split-level]");
  const canvas = split.locator("[data-split-water]");
  await expect(split).toHaveAttribute("data-split-render", "ready");
  await expectSinglePlate(split, "between");
  await expect(split).toHaveAttribute("data-split-effects", "ready");
  const progress = Number(await chapter.getAttribute("data-progress"));
  const time = Number(await canvas.getAttribute("data-split-time"));
  const draws = Number(await canvas.getAttribute("data-split-draws"));
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-split-draws")))
    .toBeGreaterThan(draws + 2);
  expect(Number(await canvas.getAttribute("data-split-time"))).toBeGreaterThan(
    time,
  );
  expect(
    await canvas.evaluate((node) => {
      const surface = node as HTMLCanvasElement;
      return surface.getContext("2d")!.getImageData(0, 0, 1, 1).data[3];
    }),
  ).toBe(0);
  expect(
    Math.abs(Number(await chapter.getAttribute("data-progress")) - progress),
  ).toBeLessThan(0.5);
  await seek(page, 0.97);
  await expectSinglePlate(split, "beneath");
  await expect(
    chapter.getByRole("heading", { name: "Beneath the Surface" }),
  ).toBeVisible();
  await seek(page, 0.84);
  await expectSinglePlate(split, "between");
  await expect(
    chapter.getByRole("heading", { name: "Between Two Worlds" }),
  ).toBeVisible();
  await seek(page, 0.64);
  await expect(
    chapter.getByRole("heading", { name: "Jaws of the Ancient World" }),
  ).toBeVisible();
  await seek(page, 0.44);
  await expect(
    chapter.locator("[data-scene='04-crocodilian']"),
  ).toHaveAttribute("data-croc-beat", "eyes");
  await seek(page, 0.18);
  await expect(chapter).toHaveAttribute("data-chapter-copy", "giants");
  await seek(page, 0.03);
  await expect(chapter).toHaveAttribute("data-chapter-copy", "river");
  expect(errors).toEqual([]);
});

test("river discoveries, panels and stored progress remain available on mobile with Motion off", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() =>
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({ motionEnabled: false, quality: "light" }),
    ),
  );
  const chapter = await enter(page);
  await seek(page, 0.24);
  await expect(
    chapter.locator("[data-river-museum-actions] details summary"),
  ).toContainText("4 notes");
  await seek(page, 0.62);
  await expect(
    chapter.locator("[data-river-museum-actions] details summary"),
  ).toContainText("5 notes");
  await seek(page, 0.75);
  await expect(
    chapter.getByRole("heading", { name: "Between Two Worlds" }),
  ).toBeVisible();
  await expect(chapter.locator("[data-river-museum-actions]")).toBeVisible();
  await expect(
    chapter.locator("[data-river-hotspot='s04-ecosystem']"),
  ).toBeVisible();
  await expect(chapter.locator("[data-split-level]")).toHaveAttribute(
    "data-split-render",
    "ready",
  );
  await seek(page, 0.96);
  for (const id of ["s04-ancient-fish", "s04-sunlight", "s04-riverbed"])
    await expect(chapter.locator(`[data-river-hotspot='${id}']`)).toBeVisible();
  await seek(page, 0.75);
  const splitProgress = await chapter.getAttribute("data-progress");
  await chapter.locator("[data-river-hotspot='s04-ecosystem']").click();
  await expect(page.getByRole("dialog", { name: "Field Note" })).toBeVisible();
  const ecosystem = page.locator('[data-note-id="s04-ecosystem"]');
  await expect(ecosystem).toBeVisible();
  await expect(ecosystem.locator("figure img")).toHaveCount(2);
  expect(
    await ecosystem
      .locator("figure img")
      .evaluateAll((images) =>
        images.every(
          (image) =>
            image instanceof HTMLImageElement &&
            image.complete &&
            image.naturalWidth > 0,
        ),
      ),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Field Note" })).toHaveCount(0);
  expect(await chapter.getAttribute("data-progress")).toBe(splitProgress);
  await chapter.getByRole("button", { name: "Field Notes" }).click();
  await expect(page.getByRole("dialog", { name: "Field Note" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Field Note" })).toHaveCount(0);
  await chapter.getByRole("button", { name: "Compare Scale" }).click();
  const compare = page.getByRole("dialog", { name: "Compare Scale" });
  await expect(
    compare.locator('[data-river-scale="crocodilian"]'),
  ).toBeVisible();
  const switcher = compare.getByRole("group", { name: "River animal" });
  const indicatorX = () =>
    switcher.evaluate(
      (node) => new DOMMatrix(getComputedStyle(node, "::before").transform).m41,
    );
  await expect.poll(indicatorX).toBeGreaterThan(80);
  await compare.getByRole("button", { name: "Triceratops" }).click();
  await expect(
    compare.locator('[data-river-scale="triceratops"]'),
  ).toBeVisible();
  await expect.poll(indicatorX).toBeLessThan(5);
  await page.keyboard.press("Escape");
  await chapter.getByRole("button", { name: "Expedition Journal" }).click();
  await expect(
    page.getByRole("dialog", { name: "Expedition Journal" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  const discovered = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("primal.discovery.v1") || "null")
        ?.discoveredNoteIds || [],
  );
  expect(discovered).toContain("s04-ecosystem");
  await page.reload();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("primal.discovery.v1") || "null")
          ?.discoveredNoteIds || [],
    ),
  ).toContain("s04-ecosystem");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
});

test("Motion off rebuilds the static split frame after leaving and returning to Chapter 04", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() =>
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({ motionEnabled: false, quality: "light" }),
    ),
  );
  const chapter = await enter(page);
  await seek(page, 0.75);
  const split = chapter.locator("[data-split-level]");
  await expect(split).toHaveAttribute("data-split-render", "ready");
  await expect
    .poll(async () =>
      Number(
        await split
          .locator("[data-split-water]")
          .getAttribute("data-split-draws"),
      ),
    )
    .toBeGreaterThan(0);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect
    .poll(async () =>
      split.evaluate((node) =>
        Number.parseFloat(
          getComputedStyle(node).getPropertyValue("--split-reveal-top"),
        ),
      ),
    )
    .toBeGreaterThan(100);
  await seek(page, 0.75);
  await expect(split).toHaveAttribute("data-split-render", "ready");
  await expectSinglePlate(split, "between");
  await expect
    .poll(async () =>
      Number(
        await split
          .locator("[data-split-water]")
          .getAttribute("data-split-draws"),
      ),
    )
    .toBeGreaterThan(0);
  await expect
    .poll(async () =>
      Number(
        await split
          .locator("[data-split-water]")
          .getAttribute("data-split-waterline"),
      ),
    )
    .toBeGreaterThan(0.35);
});

test("the single image remains visible when the water effects cannot initialize", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route("**/s04-split-caustics-mask.png", (route) => route.abort());
  const chapter = await enter(page);
  await seek(page, 0.84);
  const split = chapter.locator("[data-split-level]");
  await expect(split).toHaveAttribute("data-split-render", "ready");
  await expect(split).toHaveAttribute("data-split-effects", "off");
  await expectSinglePlate(split, "between");
  await expect(split.locator("[data-split-water]")).toHaveCSS("opacity", "0");
});

test("both descent framings keep their base images and live effects", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const chapter = await enter(page);
  const split = chapter.locator("[data-split-level]");
  const canvas = split.locator("[data-split-water]");
  for (const [progress, shot] of [
    [0.84, "between"],
    [0.97, "beneath"],
  ] as const) {
    await seek(page, progress);
    await expect(split).toHaveAttribute("data-split-render", "ready");
    await expectSinglePlate(split, shot);
    expect(
      await split.evaluate((node) =>
        Number.parseFloat(
          getComputedStyle(node).getPropertyValue("--split-reveal-top"),
        ),
      ),
    ).toBeLessThan(0);
  }
  await seek(page, 0.84);
  await split.evaluate((node) =>
    node.setAttribute("data-split-freeze-camera", ""),
  );
  await page.waitForTimeout(120);
  const before = {
    draws: Number(await canvas.getAttribute("data-split-draws")),
    wave: Number(await canvas.getAttribute("data-split-wave-y")),
    transform: await split
      .locator("img")
      .first()
      .evaluate((node) => getComputedStyle(node).transform),
  };
  await page.waitForTimeout(1300);
  expect(Number(await canvas.getAttribute("data-split-draws"))).toBeGreaterThan(
    before.draws + 8,
  );
  expect(
    Math.abs(
      Number(await canvas.getAttribute("data-split-wave-y")) - before.wave,
    ),
  ).toBeGreaterThan(1);
  const afterTransform = await split
    .locator("img")
    .first()
    .evaluate((node) => getComputedStyle(node).transform);
  const matrixValues = (transform: string) =>
    transform
      .slice(transform.indexOf("(") + 1, transform.lastIndexOf(")"))
      .split(",")
      .map(Number);
  const beforeMatrix = matrixValues(before.transform);
  const afterMatrix = matrixValues(afterTransform);
  expect(Math.abs(afterMatrix[4] - beforeMatrix[4])).toBeLessThan(2);
  expect(Math.abs(afterMatrix[5] - beforeMatrix[5])).toBeLessThan(2);
  expect(afterMatrix[0]).toBeCloseTo(beforeMatrix[0], 3);
});

test("pointer moves the active image without activating another image", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const chapter = await enter(page);
  await seek(page, 0.84);
  const split = chapter.locator("[data-split-level]");
  await page.mouse.move(70, 480);
  await page.waitForTimeout(800);
  const left = await split.evaluate((node) =>
    Number(
      getComputedStyle(node)
        .getPropertyValue("--split-image-x")
        .replace("px", ""),
    ),
  );
  await page.mouse.move(1370, 480);
  await page.waitForTimeout(800);
  const right = await split.evaluate((node) =>
    Number(
      getComputedStyle(node)
        .getPropertyValue("--split-image-x")
        .replace("px", ""),
    ),
  );
  expect(right - left).toBeGreaterThan(8);
  await expectSinglePlate(split, "between");
});

test("the submerged frame remains visible until the next chapter enters", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const chapter = await enter(page);
  const viewport = chapter.locator("[data-river-viewport]");
  await seek(page, 0.97);
  await expectSinglePlate(chapter.locator("[data-split-level]"), "beneath");
  const before = Number(
    await viewport.evaluate((node) =>
      getComputedStyle(node).getPropertyValue("--river-exit-opacity"),
    ),
  );
  await seek(page, 0.998);
  const after = Number(
    await viewport.evaluate((node) =>
      getComputedStyle(node).getPropertyValue("--river-exit-opacity"),
    ),
  );
  expect(before).toBe(0);
  expect(after).toBe(0);
  const [underwater] = await renderedColors(page, [[720, 450]]);
  expect(underwater[1]).toBeGreaterThan(35);
  await chapter.evaluate((node) =>
    scrollTo({
      top: node.getBoundingClientRect().bottom + scrollY - innerHeight / 2,
      behavior: "instant",
    }),
  );
  await expect
    .poll(async () =>
      viewport.evaluate((node) => node.getBoundingClientRect().top),
    )
    .toBeLessThan(-300);
  await expect
    .poll(async () =>
      page
        .locator("#into-the-depths")
        .evaluate((node) => node.getBoundingClientRect().top < innerHeight),
    )
    .toBe(true);
  await seek(page, 0.97);
  await expectSinglePlate(chapter.locator("[data-split-level]"), "beneath");
});

test("the descent stays colored instead of flashing white", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await enter(page);
  for (const progress of [0.87, 0.885, 0.895, 0.905, 0.915, 0.93, 0.96]) {
    await seek(page, progress);
    const [center, ...detail] = await renderedColors(page, [
      [720, 450],
      [800, 120],
      [1000, 120],
      [1150, 200],
      [900, 750],
      [1250, 700],
    ]);
    expect(Math.max(...center), `scene brightness at ${progress}`).toBeLessThan(
      155,
    );
    if (progress >= 0.93)
      expect(
        Math.max(...detail.flat()) - Math.min(...detail.flat()),
        `underwater detail at ${progress}`,
      ).toBeGreaterThan(15);
  }
});

test("both river scale tabs use silhouettes and keep the source readable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const chapter = await enter(page);
  await seek(page, 0.75);
  await chapter.getByRole("button", { name: "Compare Scale" }).click();
  const dialog = page.getByRole("dialog", { name: "Compare Scale" });
  for (const [name, length] of [
    ["Triceratops", 9],
    ["Crocodilian", 10],
  ] as const) {
    await dialog.getByRole("button", { name }).click();
    await expect(dialog.locator("[data-river-silhouette]")).toHaveCount(1);
    await expect(dialog.locator("[data-river-human]")).toHaveCount(1);
    const widths = await dialog
      .locator("[data-scale-chart]")
      .evaluate((svg) => {
        const animal = svg.querySelector<SVGGraphicsElement>(
          "[data-river-silhouette]",
        )!;
        const human =
          svg.querySelector<SVGGraphicsElement>("[data-river-human]")!;
        return [
          (animal.getBBox().width * animal.getCTM()!.a) /
            (svg as SVGSVGElement).getCTM()!.a,
          (human.getBBox().height * human.getCTM()!.d) /
            (svg as SVGSVGElement).getCTM()!.d,
        ];
      });
    expect(widths[0]).toBeCloseTo(length, 1);
    expect(widths[1]).toBeCloseTo(1.75, 2);
    const body = dialog.locator("[data-dialog-body]");
    await body.evaluate((node) => (node.scrollTop = node.scrollHeight));
    const sourceVisible = await dialog
      .locator("a[href^='https']")
      .last()
      .evaluate((node) => {
        const source = node.getBoundingClientRect();
        const body = node
          .closest("[data-dialog-body]")!
          .getBoundingClientRect();
        return source.bottom <= body.bottom + 1 && source.top >= body.top - 1;
      });
    expect(sourceVisible).toBe(true);
  }
});

test("the crocodilian yields once to the surface as the chapter scrolls forward and back", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const chapter = await enter(page);
  const split = chapter.locator("[data-split-level]");
  const samples: { progress: number; revealTop: number; copy: string }[] = [];

  await seek(page, 0.35);
  await expect(
    split.locator("[data-split-image], [data-deep-image]"),
  ).toHaveCount(2);
  await expect(split.locator("[data-fish-id]")).toHaveCount(5);
  expect(
    await split.evaluate((node) =>
      Number.parseFloat(
        getComputedStyle(node).getPropertyValue("--split-reveal-top"),
      ),
    ),
  ).toBeGreaterThan(100);

  for (const progress of [
    0.64, 0.67, 0.68, 0.69, 0.7, 0.71, 0.74, 0.84, 0.97,
  ]) {
    await seek(page, progress);
    samples.push(
      await chapter.evaluate((node) => ({
        progress: Number(node.dataset.progress) / 100,
        revealTop: Number.parseFloat(
          getComputedStyle(
            node.querySelector("[data-split-level]")!,
          ).getPropertyValue("--split-reveal-top"),
        ),
        copy: node.dataset.chapterCopy ?? "",
      })),
    );
  }

  expect(samples[0].revealTop).toBeGreaterThan(100);
  expect(samples[5].revealTop).toBeLessThan(0);
  expect(samples.map((sample) => sample.copy)).toEqual([
    "jaws",
    "jaws",
    "between",
    "between",
    "between",
    "between",
    "between",
    "between",
    "beneath",
  ]);
  for (let index = 1; index < samples.length; index++) {
    expect(samples[index].progress).toBeGreaterThan(
      samples[index - 1].progress,
    );
    expect(samples[index].revealTop).toBeLessThanOrEqual(
      samples[index - 1].revealTop,
    );
  }
  expect(
    await split
      .locator("img")
      .evaluateAll((images) =>
        images.every(
          (image) =>
            image instanceof HTMLImageElement &&
            image.complete &&
            image.naturalWidth > 0,
        ),
      ),
  ).toBe(true);

  for (const progress of [0.84, 0.71, 0.68, 0.64]) {
    await seek(page, progress);
    const revealTop = await split.evaluate((node) =>
      Number.parseFloat(
        getComputedStyle(node).getPropertyValue("--split-reveal-top"),
      ),
    );
    expect(revealTop).toBeCloseTo(
      samples.find((sample) => Math.abs(sample.progress - progress) < 0.002)!
        .revealTop,
      1,
    );
  }
});

test("the two underwater inspection states stay usable across acceptance viewports", async ({
  page,
}) => {
  const sizes = [
    [1280, 800],
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
    [3200, 1800],
    [768, 1024],
    [1024, 768],
    [320, 568],
    [390, 844],
    [402, 874],
    [440, 956],
  ] as const;
  await page.setViewportSize({ width: sizes[0][0], height: sizes[0][1] });
  const chapter = await enter(page);
  const split = chapter.locator("[data-split-level]");
  for (const [width, height] of sizes) {
    await test.step(`${width} × ${height}`, async () => {
      await page.setViewportSize({ width, height });
      for (const [progress, shot] of [
        [0.75, "between"],
        [0.96, "beneath"],
      ] as const) {
        await seek(page, progress);
        await expectSinglePlate(split, shot);
        await expect(
          chapter.locator("[data-river-museum-actions]"),
        ).toBeVisible();
        await expect
          .poll(() =>
            chapter.locator("[data-river-hotspot]:not([hidden])").count(),
          )
          .toBeGreaterThan(0);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
        ).toBeLessThanOrEqual(1);
      }
    });
  }
});
