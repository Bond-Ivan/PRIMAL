import { expect, test } from "./ready";

const viewports = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 3440, height: 1440 },
  { width: 3840, height: 2160 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 320, height: 568 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 402, height: 874 },
  { width: 440, height: 956 },
  { width: 812, height: 375 },
];

test("Chapter 03 loads eight spatial layers at every target viewport", async ({
  page,
}) => {
  const errors: string[] = [];
  const failedAssets: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.url().includes("/scene-03/") && response.status() >= 400)
      failedAssets.push(response.url());
  });

  for (const [index, viewport] of viewports.entries()) {
    await page.setViewportSize(viewport);
    if (index === 0)
      await page.goto("/#masters-of-the-sky", {
        waitUntil: "domcontentloaded",
      });
    else await page.reload({ waitUntil: "domcontentloaded" });
    const scene = page.locator('[data-scene="03"]');
    await expect(scene).toHaveAttribute("data-ready", "true");
    await expect(
      scene.getByRole("heading", { name: "Masters of the Sky" }),
    ).toBeVisible();
    await expect(scene.locator("[data-sky-layer]")).toHaveCount(8);
    await expect
      .poll(
        () =>
          page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth + 1,
          ),
        { message: `${viewport.width}×${viewport.height} overflow` },
      )
      .toBe(false);
    await expect
      .poll(
        () =>
          page.evaluate(() =>
            [
              ...document.querySelectorAll<HTMLImageElement>(
                '[data-scene="03"] img',
              ),
            ].every((image) => image.complete && image.naturalWidth > 0),
          ),
        { message: `${viewport.width}×${viewport.height} images` },
      )
      .toBe(true);
    await expect
      .poll(
        () =>
          scene.evaluate((node) => Math.abs(node.getBoundingClientRect().top)),
        { message: `${viewport.width}×${viewport.height} anchor` },
      )
      .toBeLessThan(4);
  }
  expect(failedAssets).toEqual([]);
  expect(errors).toEqual([]);
});

test("Chapter 03 keeps navigation to adjacent chapters and existing preferences", async ({
  page,
}) => {
  await page.goto("/#masters-of-the-sky");
  const sky = page.locator('[data-scene="03"]');
  await expect(sky).toHaveAttribute("data-ready", "true");
  await page.getByRole("button", { name: "Open settings" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Light", exact: true }).click();
  await expect(page.locator('[data-quality="light"]')).toHaveCount(1);
  await expect(sky.locator('[data-sky-layer="sky"] img')).toHaveCSS(
    "filter",
    "none",
  );
  await page.getByRole("button", { name: "On", exact: true }).click();
  await expect(sky.locator("[data-sky-layer]")).toHaveCount(8);
  await page.getByRole("button", { name: "Close" }).click();
  await page.locator('[data-scene="02"]').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-scene="02"]')).toBeInViewport();
  await sky.scrollIntoViewIfNeeded();
  await page.locator("#river-of-armor").scrollIntoViewIfNeeded();
  await expect(page.locator("#river-of-armor")).toBeInViewport();
  await page.reload();
  await expect(page.locator('[data-scene="03"]')).toHaveAttribute(
    "data-ready",
    "true",
  );
});

test("high-density viewports keep the live wing finish and layout registered", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/#masters-of-the-sky", { waitUntil: "domcontentloaded" });
    const scene = page.locator('[data-scene="03"]');
    await expect(scene).toHaveAttribute("data-ready", "true");
    await page.waitForTimeout(550);
    await page.evaluate(() => {
      const node = document.querySelector<HTMLElement>('[data-scene="03"]')!;
      window.scrollTo({
        top: node.offsetTop + (node.offsetHeight - innerHeight) * 0.99,
        behavior: "instant",
      });
    });
    await expect
      .poll(async () => Number(await scene.getAttribute("data-progress")))
      .toBeGreaterThan(97);
    expect(await page.evaluate(() => devicePixelRatio)).toBe(2);
    await expect(scene.locator("[data-sky-wing-detail]")).toHaveCSS(
      "opacity",
      "1",
    );
    expect(
      Number(
        await scene
          .locator("[data-ptero-rig]")
          .getAttribute("data-flight-scale"),
      ),
    ).toBeGreaterThan(15);
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      )
      .toBe(true);
  }
  await context.close();
});
