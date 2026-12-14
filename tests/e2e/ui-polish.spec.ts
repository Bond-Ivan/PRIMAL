import { expect, test } from "./ready";

test("archive combobox supports keyboard, cancellation, outside click and URL state", async ({
  page,
}) => {
  await page.goto("/archive#collection");
  const group = page.getByRole("combobox", { name: "Group", exact: true });
  await group.focus();
  await page.keyboard.press("Space");
  await expect(group).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("option", { name: "All groups", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(group).toContainText("Marine reptile");
  await expect(page.locator("[data-species]")).toHaveCount(1);
  await expect(page).toHaveURL(/group=Marine/);
  await expect(group).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Home");
  await page.keyboard.press("Escape");
  await expect(group).toContainText("Marine reptile");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Home");
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-species]")).toHaveCount(9);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("t");
  await page.keyboard.press("Enter");
  await expect(group).toContainText("Theropod dinosaur");
  await expect(page.locator("[data-species]")).toHaveCount(2);
  await group.click();
  await page.getByRole("status").click();
  await expect(group).toHaveAttribute("aria-expanded", "false");
  await group.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Tab");
  await expect(group).toHaveAttribute("aria-expanded", "false");
  await expect(
    page.getByRole("combobox", { name: "Period", exact: true }),
  ).toBeFocused();
  await page
    .getByRole("button", { name: "Clear filters", exact: true })
    .click();
  await expect(page.locator("[data-species]")).toHaveCount(9);
});

test("archive dropdown fits above a low trigger and supports touch selection", async ({
  page,
  browser,
}) => {
  await page.goto("/archive");
  const touchContext = await browser.newContext({
    hasTouch: true,
    viewport: { width: 320, height: 568 },
  });
  const touchPage = await touchContext.newPage();
  await touchPage.goto(page.url());
  const group = touchPage.getByRole("combobox", { name: "Group", exact: true });
  await group.evaluate((el) =>
    window.scrollTo(
      0,
      el.getBoundingClientRect().bottom + scrollY - innerHeight + 50,
    ),
  );
  await group.tap();
  const list = touchPage.getByRole("listbox");
  await expect(list).toBeVisible();
  const rect = await list.boundingBox();
  expect(rect!.x).toBeGreaterThanOrEqual(7);
  expect(rect!.y).toBeGreaterThanOrEqual(7);
  expect(rect!.x + rect!.width).toBeLessThanOrEqual(313);
  expect(rect!.y + rect!.height).toBeLessThanOrEqual(561);
  await expect(list).toHaveAttribute("data-above", "true");
  await touchPage.getByRole("option", { name: "Turtle", exact: true }).tap();
  await expect(touchPage.locator("[data-species]")).toHaveCount(1);
  await expect(touchPage.locator('[data-species="glyptops"]')).toBeAttached();
  await touchContext.close();
});

for (const language of ["en", "ru", "zh-Hans"]) {
  test(`archive aligned rows and approved whole images across five viewports (${language})`, async ({
    page,
  }) => {
    await page.addInitScript(
      (language) => localStorage.setItem("primal-language", language),
      language,
    );
    await page.goto("/archive");
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await page.locator("[data-species] img").evaluateAll((images) =>
      images.forEach((image) => {
        (image as HTMLImageElement).loading = "eager";
      }),
    );
    await expect
      .poll(() =>
        page
          .locator("[data-species] img")
          .evaluateAll((images) =>
            images.every(
              (image) =>
                (image as HTMLImageElement).complete &&
                (image as HTMLImageElement).naturalWidth > 0,
            ),
          ),
      )
      .toBe(true);
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [768, 1024],
      [1440, 900],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      const state = await page
        .locator("[data-species]")
        .evaluateAll((cards) => {
          const rows = new Map<number, number[][]>();
          for (const card of cards) {
            const rect = card.getBoundingClientRect();
            const elements = [
              card.querySelector("img")!.parentElement!,
              ...card.querySelectorAll(
                '[class*="category"],h3,[class*="scientific"],[class*="description"],[class*="facts"],[class*="exhibitFoot"],[class*="exhibitActions"]',
              ),
            ];
            const values = [
              rect.height,
              ...elements.flatMap((el) => {
                const r = el.getBoundingClientRect();
                return [r.top, r.bottom];
              }),
            ];
            const key = Math.round(rect.top);
            rows.set(key, [...(rows.get(key) ?? []), values]);
          }
          return {
            overflow: document.documentElement.scrollWidth - innerWidth,
            rows: [...rows.values()],
            captionsClear: cards.every((card) => {
              const plate = card
                .querySelector("img")!
                .parentElement!.getBoundingClientRect();
              const caption = card
                .querySelector('[class*="artMetadata"]')!
                .getBoundingClientRect();
              return caption.top >= plate.bottom - 1;
            }),
          };
        });
      expect(state.overflow, `${width}px overflow`).toBeLessThanOrEqual(1);
      expect(state.captionsClear, `${width}px labels overlap artwork`).toBe(
        true,
      );
      for (const row of state.rows) {
        if (row.length < 2) continue;
        for (let metric = 0; metric < row[0].length; metric++)
          expect(
            Math.abs(row[0][metric] - row[1][metric]),
            `${width}px metric ${metric}`,
          ).toBeLessThanOrEqual(1);
      }
    }
    for (const [id, file, ratio] of [
      ["triceratops", "archive-triceratops-wide.webp", 1672 / 941],
      ["ancient-crocodilian", "archive-crocodilian-wide.webp", 1672 / 941],
    ] as const) {
      const image = page.locator(`[data-species="${id}"] img`);
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          image.evaluate(
            (el) =>
              (el as HTMLImageElement).complete &&
              (el as HTMLImageElement).naturalWidth > 0,
          ),
        )
        .toBe(true);
      const state = await image.evaluate((el) => {
        const image = el as HTMLImageElement;
        return {
          src: image.currentSrc,
          ratio: image.naturalWidth / image.naturalHeight,
          fit: getComputedStyle(image).objectFit,
          height: image.getBoundingClientRect().height,
          frameHeight: image.parentElement!.getBoundingClientRect().height,
          width: image.getBoundingClientRect().width,
          frameWidth: image.parentElement!.getBoundingClientRect().width,
          padding: getComputedStyle(image).padding,
          mask: getComputedStyle(image).maskImage,
        };
      });
      expect(state.src).toContain(file);
      expect(state.ratio).toBeCloseTo(ratio, 2);
      expect(state.fit).toBe("contain");
      expect(state.height).toBeLessThanOrEqual(state.frameHeight + 1);
      // The fitted painting occupies the entire frame, with no letterboxing or mask over the animal.
      expect(state.frameWidth / state.frameHeight).toBeCloseTo(state.ratio, 3);
      expect(state.width).toBeCloseTo(state.frameWidth, 0);
      expect(state.height).toBeCloseTo(state.frameHeight, 0);
      expect(state.padding).toBe("0px");
      expect(state.mask).toBe("none");
    }
    // Larger system text must retain complete paragraphs and keep rows aligned.
    await page.addStyleTag({ content: "html {font-size: 20px !important}" });
    await page.setViewportSize({ width: 768, height: 1024 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
  });
}

test("navigation decoration stays below links inside its content frame on a short screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => localStorage.setItem("primal-language", "ru"));
  await page.goto("/archive");
  await page.locator("[data-mobile-menu-toggle]").click();
  const panel = page.locator("[data-mobile-menu-panel]");
  await panel.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  const state = await panel.evaluate((el) => {
    const fern = el.querySelector('[class*="fern"]')!;
    const frame = el.querySelector('[class*="panelContent"]')!;
    const links = el.querySelectorAll("nav a");
    return {
      fern: fern.getBoundingClientRect().toJSON(),
      frame: frame.getBoundingClientRect().toJSON(),
      last: links[links.length - 1].getBoundingClientRect().toJSON(),
      background: getComputedStyle(fern).backgroundImage,
      scroll: scrollY,
    };
  });
  expect(state.fern.top - state.last.bottom).toBeGreaterThanOrEqual(15);
  expect(state.fern.bottom).toBeLessThanOrEqual(state.frame.bottom);
  expect(state.background).toContain("fern-bush.webp");
  await page.mouse.wheel(0, 400);
  expect(await page.evaluate(() => scrollY)).toBe(state.scroll);
  await page.keyboard.press("Escape");
  await expect(panel).not.toBeAttached();
  await expect(page.locator("[data-mobile-menu-toggle]")).toBeFocused();
});

test("upper ocean surface refracts while the plate and lower scene stay registered", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#into-the-depths", { waitUntil: "domcontentloaded" });
  const chapter = page.locator("#into-the-depths");
  await chapter.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(chapter).toHaveAttribute("data-ready", "true");
  await expect
    .poll(async () => {
      await chapter.evaluate((el) => {
        el.setAttribute("data-ocean-disable-idle", "");
        el.setAttribute("data-ocean-pose-seconds", "1");
        el.setAttribute("data-ocean-light-seconds", "1");
        const section = el as HTMLElement;
        scrollTo(
          0,
          section.offsetTop + (section.offsetHeight - innerHeight) * 0.9,
        );
      });
      await page.waitForTimeout(55);
      return Number(await chapter.getAttribute("data-progress"));
    })
    .toBeGreaterThan(88);
  const surface = chapter.locator("[data-ocean-surface]");
  await expect(surface).toHaveAttribute("data-surface-frame", /\d+/);
  const read = () =>
    surface.evaluate((el) => {
      const c = el as HTMLCanvasElement;
      const ctx = c.getContext("2d")!;
      const bytes = ctx.getImageData(0, 0, c.width, c.height).data;
      let lowerAlpha = 0;
      let hash = 2166136261;
      for (let index = 0; index < bytes.length; index += 4)
        hash = Math.imul(hash ^ bytes[index], 16777619) >>> 0;
      for (let y = Math.ceil(c.height * 0.28); y < c.height; y++)
        for (let x = 0; x < c.width; x++)
          lowerAlpha += bytes[(y * c.width + x) * 4 + 3];
      const image = c.previousElementSibling as HTMLImageElement;
      const rect = image.getBoundingClientRect();
      const box = c.getBoundingClientRect();
      const scale = Math.max(box.width / c.width, box.height / c.height);
      const originX = box.left + (box.width - c.width * scale) / 2;
      const originY = box.top + (box.height - c.height * scale) / 2;
      const headerBottom = document
        .querySelector("header")!
        .getBoundingClientRect().bottom;
      const x = (innerWidth * 0.45 - originX) / scale;
      const y = Math.max(0, (headerBottom + 12 - originY) / scale);
      const width = (innerWidth * 0.5) / scale;
      const height = Math.min(c.height * 0.26 - y, 150 / scale);
      const patch = document.createElement("canvas");
      patch.width = 192;
      patch.height = 64;
      const patchContext = patch.getContext("2d")!;
      // Composite the water over its plate in the part actually visible below
      // the header. A changing offscreen pixel alone must not pass this check.
      patchContext.drawImage(
        image,
        (x * image.naturalWidth) / c.width,
        (y * image.naturalHeight) / c.height,
        (width * image.naturalWidth) / c.width,
        (height * image.naturalHeight) / c.height,
        0,
        0,
        192,
        64,
      );
      patchContext.drawImage(c, x, y, width, height, 0, 0, 192, 64);
      return {
        image: hash,
        lowerAlpha,
        plate: rect.toJSON(),
        time: Number(c.dataset.surfaceTime),
        visible: Array.from(patchContext.getImageData(0, 0, 192, 64).data),
      };
    });
  await expect(chapter).toHaveAttribute("data-ocean-nature-running", "true");
  const before = await read();
  await expect
    .poll(async () => Number(await surface.getAttribute("data-surface-time")))
    .toBeGreaterThan(before.time + 1.4);
  const after = await read();
  expect(after.image).not.toBe(before.image);
  let squaredDifference = 0;
  let changedPixels = 0;
  for (let index = 0; index < before.visible.length; index += 4) {
    let pixelDifference = 0;
    for (let channel = 0; channel < 3; channel++) {
      const delta = Math.abs(
        after.visible[index + channel] - before.visible[index + channel],
      );
      squaredDifference += delta * delta;
      pixelDifference = Math.max(pixelDifference, delta);
    }
    if (pixelDifference >= 3) changedPixels++;
  }
  expect(Math.sqrt(squaredDifference / (192 * 64 * 3))).toBeGreaterThan(3);
  expect(changedPixels / (192 * 64)).toBeGreaterThan(0.18);
  expect(after.time - before.time).toBeGreaterThan(0.7);
  expect(after.lowerAlpha).toBe(0);
  expect(Math.abs(after.plate.x - before.plate.x)).toBeLessThan(0.1);
  expect(Math.abs(after.plate.y - before.plate.y)).toBeLessThan(0.1);
  await expect(chapter.locator("canvas")).toHaveCount(3);
});
