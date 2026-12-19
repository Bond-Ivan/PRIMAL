import { expect, test } from "./ready";

test.use({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 440, height: 740 },
});

test("touch chapters fill the changing viewport and meet at their edges", async ({
  page,
  baseURL,
}) => {
  const paths = new Set<string>();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.request().resourceType() !== "image") return;
    if (response.status() >= 400) errors.push(response.url());
    paths.add(new URL(response.url()).pathname);
  });
  await page.addInitScript(() => localStorage.setItem("primal-language", "ru"));
  await page.goto(baseURL!);
  await expect(page.locator("#dawn-of-titans")).toHaveAttribute(
    "data-timeline-ready",
    "true",
  );
  await expect(page.locator("#dawn-viewport")).toHaveCSS("position", "sticky");
  expect(
    await page
      .locator("header")
      .evaluate((node: HTMLElement) => node.offsetHeight),
  ).toBeLessThanOrEqual(64);
  // Keep the tracks at the small height as Safari does when its bars retract.
  await page.evaluate(() => {
    for (const node of document.querySelectorAll<HTMLElement>(
      "main > section[data-scene]",
    ))
      node.style.height = getComputedStyle(node).height;
  });
  for (const height of [848, 740]) {
    await page.setViewportSize({ width: 440, height });
    for (const id of ["01", "02", "03", "04", "05", "06"]) {
      const scene = page.locator('[data-scene="' + id + '"]');
      await scene.evaluate((node: HTMLElement) =>
        window.scrollTo({
          top: node.offsetTop + (node.offsetHeight - innerHeight) * 0.55,
          behavior: "instant",
        }),
      );
      await expect
        .poll(() =>
          scene.evaluate((node: HTMLElement) => {
            const rect = node.firstElementChild!.getBoundingClientRect();
            return Math.abs(rect.top) + Math.abs(rect.bottom - innerHeight);
          }),
        )
        .toBeLessThan(2);
      if (id === "01")
        await expect
          .poll(() =>
            scene.evaluate((node: HTMLElement) =>
              Number(node.dataset.progress),
            ),
          )
          .toBeCloseTo(55, 0);
      if (id === "06") continue;
      await scene.evaluate((node: HTMLElement) =>
        window.scrollTo({
          top: node.offsetTop + node.offsetHeight - innerHeight / 2,
          behavior: "instant",
        }),
      );
      await expect
        .poll(() =>
          scene.evaluate((node: HTMLElement) => {
            const next = node.nextElementSibling!.nextElementSibling!;
            return Math.abs(
              node.firstElementChild!.getBoundingClientRect().bottom -
                next.firstElementChild!.getBoundingClientRect().top,
            );
          }),
        )
        .toBeLessThan(2);
    }
  }
  expect(
    [...paths].some((path) =>
      path.endsWith("/mobile/scene-01/sauropod-hero.avif"),
    ),
  ).toBe(true);
  expect(
    [...paths].filter((path) =>
      /\/scene-01\/.*\.png$|\/assets-optimized\/scene-01\/sauropod-hero\.(avif|webp)$/.test(
        path,
      ),
    ),
  ).toEqual([]);
  expect(errors).toEqual([]);
});
