import { expect, test } from "@playwright/test";

for (const [file, width] of [
  ["large-leaf-plant.png", 1440],
  ["s01-overhanging-branch.webp", 390],
  ["s01-waterfall-flow-mask.webp", 1280],
] as const) {
  test("keeps the first frame covered until " + file, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/" + file, async (route) => {
      await pending;
      await route.continue();
    });
    const requested = page.waitForRequest("**/" + file);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await requested;
    const images = page.locator("#dawn-viewport img");
    const loader = page.locator(".expedition-loader");
    await expect(images).toHaveCount(21);
    await expect
      .poll(() =>
        images.evaluateAll(
          (nodes) =>
            nodes.filter(
              (node) =>
                node instanceof HTMLImageElement &&
                node.complete &&
                node.naturalWidth,
            ).length,
        ),
      )
      .toBeGreaterThanOrEqual(20);
    await expect(loader).toBeVisible();
    await expect(page.locator("#root")).toHaveJSProperty("inert", true);
    expect(
      await page.evaluate(
        () =>
          document
            .elementFromPoint(innerWidth / 2, innerHeight / 2)
            ?.closest(".expedition-loader") != null,
      ),
    ).toBe(true);
    release();
    await expect(loader).toHaveCount(0);
    await expect(page.locator("#root")).toHaveJSProperty("inert", false);
    expect(
      await images.evaluateAll((nodes) =>
        nodes.every(
          (node) =>
            node instanceof HTMLImageElement &&
            node.complete &&
            node.naturalWidth,
        ),
      ),
    ).toBe(true);
    await expect(page.locator("#dawn-viewport [data-scenery]")).toBeVisible();
  });
}

test("decodes the PNG fallback before opening the chapter", async ({
  page,
}) => {
  await page.route("**/s01-terrain-v2.webp", (r) => r.abort());
  await page.goto("/");
  const terrain = page.locator('[data-layer="terrain-surface"] img');
  await expect(terrain).toHaveAttribute("src", /s01-terrain-v2.png$/);
  await expect(page.locator(".expedition-loader")).toHaveCount(0);
  expect(
    await terrain.evaluate((node) => (node as HTMLImageElement).naturalWidth),
  ).toBeGreaterThan(0);
});

test("offers a reload if both versions fail, then recovers", async ({
  page,
}) => {
  await page.route("**/s01-terrain-v2.*", (r) => r.abort());
  await page.goto("/");
  const retry = page.getByRole("button", { name: "Reload page" });
  await expect(retry).toBeVisible();
  await page.unroute("**/s01-terrain-v2.*");
  await retry.click();
  await page.waitForLoadState("domcontentloaded");
  await expect(page.locator("#dawn-viewport img")).toHaveCount(21);
  await expect(page.locator(".expedition-loader")).toHaveCount(0);
});

test("waits for decoding even after every image has loaded", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const decode = HTMLImageElement.prototype.decode;
    const pending = new Promise<void>((resolve) => {
      window.addEventListener("release-decode", () => resolve(), {
        once: true,
      });
    });
    HTMLImageElement.prototype.decode = async function () {
      await decode.call(this);
      if (this.src.endsWith("/sauropod-upright.webp")) {
        this.dataset.waiting = "true";
        await pending;
      }
    };
  });
  await page.goto("/");
  await expect(page.locator("#dawn-viewport img[data-waiting]")).toHaveCount(1);
  await expect(page.locator(".expedition-loader")).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("release-decode")));
  await expect(page.locator(".expedition-loader")).toHaveCount(0);
});
