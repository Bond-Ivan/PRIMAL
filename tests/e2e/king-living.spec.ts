import { expect, test } from "./ready";

const slug = "the-king-of-the-cretaceous";

async function enter(page: import("@playwright/test").Page, progress = 0.9) {
  await page.goto(`/#${slug}`, { waitUntil: "domcontentloaded" });
  const scene = page.locator('[data-scene="06"]');
  await expect(scene).toHaveAttribute("data-ready", "true", { timeout: 30000 });
  await page.evaluate((value) => {
    const section = document.querySelector<HTMLElement>('[data-scene="06"]')!;
    scrollTo({
      top: section.offsetTop + (section.offsetHeight - innerHeight) * value,
      behavior: "instant",
    });
  }, progress);
  await expect(scene).toHaveAttribute("data-king-renderer", "webgl", {
    timeout: 30000,
  });
  return scene;
}

test("the live canvas changes without scrolling and pauses outside Chapter 06", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page);
  const canvas = scene.locator("[data-king-canvas]");
  await expect
    .poll(async () => Number(await scene.getAttribute("data-king-frames")))
    .toBeGreaterThan(60);
  const first = await canvas.screenshot();
  await page.waitForTimeout(650);
  const second = await canvas.screenshot();
  expect(first.equals(second)).toBe(false);
  const before = Number(await scene.getAttribute("data-king-frames"));
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(700);
  expect(
    Number(await scene.getAttribute("data-king-frames")),
  ).toBeLessThanOrEqual(before + 60);
  await page.evaluate(() =>
    document
      .querySelector<HTMLElement>('[data-scene="06"]')!
      .scrollIntoView({ behavior: "instant" }),
  );
  await expect(scene).toHaveAttribute("data-king-renderer", "webgl", {
    timeout: 30000,
  });
  const resumed = Number(await scene.getAttribute("data-king-frames"));
  await expect
    .poll(async () => Number(await scene.getAttribute("data-king-frames")), {
      timeout: 15000,
    })
    .toBeGreaterThan(resumed);
});

test("reduced motion stops continuous rendering while the three shots remain available", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const scene = await enter(page, 0.5);
  await expect(scene).toHaveAttribute("data-king-shot", "closeup");
  const canvas = scene.locator("[data-king-canvas]");
  const first = await canvas.screenshot();
  await page.waitForTimeout(500);
  expect((await canvas.screenshot()).equals(first)).toBe(true);
  await page.evaluate(() => {
    const section = document.querySelector<HTMLElement>('[data-scene="06"]')!;
    scrollTo({
      top: section.offsetTop + (section.offsetHeight - innerHeight) * 0.5,
      behavior: "instant",
    });
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect
    .poll(async () => Number(await scene.getAttribute("data-king-frames")))
    .toBeGreaterThan(60);
  expect((await canvas.screenshot()).equals(first)).toBe(false);
});

test("WebGL context loss restores the static fallback and recovers", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "The extension is not guaranteed by WebKit",
  );
  const scene = await enter(page);
  await expect
    .poll(async () => Number(await scene.getAttribute("data-king-frames")))
    .toBeGreaterThan(60);
  const beforeElapsed = Number(await scene.getAttribute("data-king-elapsed"));
  const beforeAt = Date.now();
  const supported = await scene
    .locator("[data-king-canvas]")
    .evaluate((canvas) => {
      const gl = (canvas as HTMLCanvasElement).getContext("webgl");
      const ext = gl?.getExtension("WEBGL_lose_context");
      (
        canvas as HTMLCanvasElement & { __loseExt?: WEBGL_lose_context }
      ).__loseExt = ext ?? undefined;
      ext?.loseContext();
      return Boolean(ext);
    });
  test.skip(!supported, "WEBGL_lose_context is unavailable");
  await expect(scene).toHaveAttribute("data-king-renderer", "static");
  await expect(scene.locator("[data-king-world]")).toHaveAttribute(
    "data-gpu-active",
    "false",
  );
  const lostAt = Date.now();
  await page.waitForTimeout(2500);
  const restoreAt = Date.now();
  await scene.locator("[data-king-canvas]").evaluate((canvas) => {
    (
      canvas as HTMLCanvasElement & { __loseExt?: WEBGL_lose_context }
    ).__loseExt?.restoreContext();
  });
  await expect(scene).toHaveAttribute("data-king-renderer", "webgl", {
    timeout: 30000,
  });
  await expect
    .poll(async () => Number(await scene.getAttribute("data-king-frames")))
    .toBeGreaterThan(60);
  const afterElapsed = Number(await scene.getAttribute("data-king-elapsed"));
  const afterAt = Date.now();
  const activeSeconds = (lostAt - beforeAt + afterAt - restoreAt) / 1000;
  // Rendering sixty recovered frames may take longer on a busy machine. The
  // 2.5-second lost-context interval must still be absent from scene time.
  expect(afterElapsed - beforeElapsed).toBeLessThan(activeSeconds + 1.2);
});
