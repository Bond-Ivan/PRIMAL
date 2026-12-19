import { expect, test } from "./ready";

test("entry button stays tappable above the chapter rail during rotation", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("primal-language", "ru"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  for (const [width, height] of [
    [568, 320],
    [844, 390],
    [932, 430],
    [320, 568],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    const button = page.locator("[data-hero-copy] button");
    await expect(button).toBeInViewport({ ratio: 1 });
    await expect
      .poll(() =>
        page.evaluate(() => {
          const rect = (selector: string) =>
            document.querySelector(selector)!.getBoundingClientRect();
          const cta = rect("[data-hero-copy] button");
          return (
            document.documentElement.scrollWidth <= innerWidth &&
            rect("[data-hero-copy]").top >= rect("header").bottom &&
            cta.bottom < rect("#dawn-viewport [data-chapter-indicator]").top &&
            !!document
              .elementFromPoint(cta.x + cta.width / 2, cta.y + cta.height / 2)
              ?.closest("[data-hero-copy] button")
          );
        }),
      )
      .toBe(true);
  }
});

test("disabling storage does not prevent entering the expedition", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage blocked", "SecurityError");
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Begin expedition" }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(75);
});
