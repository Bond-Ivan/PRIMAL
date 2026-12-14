import { expect, test } from "./ready";

const settled = async (page: import("@playwright/test").Page) => {
  await expect(page.locator("[data-page-transition]")).toHaveAttribute(
    "data-page-transition",
    "idle",
  );
  await expect(page.locator("[class*='atmosphere'][data-phase]")).toHaveCount(
    0,
  );
};

test("Archive exhibit transition preserves filters, scroll and browser history", async ({
  page,
}) => {
  await page.goto("/archive?q=sauro#collection");
  await expect(
    page.getByRole("searchbox", { name: "Search the collection" }),
  ).toHaveValue("sauro");
  const exhibit = page.getByRole("link", { name: /Explore exhibit/ });
  await exhibit.scrollIntoViewIfNeeded();
  const collectionY = await page.evaluate(() => window.scrollY);
  expect(collectionY).toBeGreaterThan(100);
  await exhibit.click();
  await expect(page.locator("[data-page-transition]")).toHaveAttribute(
    "data-page-transition",
    "outgoing",
  );
  await expect(page).toHaveURL(/\/archive\/sauropod/);
  await settled(page);
  await expect(page.locator("[data-species-detail='sauropod']")).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  await page.getByRole("link", { name: /Prehistoric Archive/ }).click();
  await expect(page).toHaveURL(/\/archive\?q=sauro#collection/);
  await settled(page);
  await expect(
    page.getByRole("searchbox", { name: "Search the collection" }),
  ).toHaveValue("sauro");
  expect(
    Math.abs((await page.evaluate(() => window.scrollY)) - collectionY),
  ).toBeLessThan(30);

  await page.goBack();
  await expect(page).toHaveURL(/\/archive\/sauropod/);
  await settled(page);
  await page.goForward();
  await expect(page).toHaveURL(/\/archive\?q=sauro#collection/);
  await settled(page);
});

test("rapid navigation cancels the previous destination and restores interaction", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "Archive" })
    .click();
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "About" })
    .click();
  await expect(page).toHaveURL(/\/about$/);
  await settled(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "Archive" })
    .click();
  await expect(page).toHaveURL(/\/archive$/);
  await settled(page);
  await expect(
    page.getByRole("link", { name: "About", exact: true }).first(),
  ).toBeEnabled();
});

test("reduced motion swaps routes without a long overlay", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/archive");
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "About" })
    .click();
  await expect(page).toHaveURL(/\/about$/);
  await settled(page);
});

test("About can reveal a specific expedition chapter", async ({ page }) => {
  await page.goto("/about");
  await page.locator('a[href="/#the-king-of-the-cretaceous"]').first().click();
  await expect(page).toHaveURL(/\/#the-king-of-the-cretaceous$/);
  await settled(page);
  const position = await page.evaluate(() => {
    const chapter = document.getElementById("the-king-of-the-cretaceous")!;
    return { y: window.scrollY, target: chapter.offsetTop };
  });
  expect(Math.abs(position.y - position.target)).toBeLessThan(80);
});

for (const chapter of [
  "dawn-of-titans",
  "the-ancient-forest",
  "masters-of-the-sky",
  "river-of-armor",
  "into-the-depths",
  "the-king-of-the-cretaceous",
]) {
  test(`museum return positions ${chapter} after pinned layout`, async ({
    page,
  }) => {
    await page.goto("/about");
    await page.locator(`a[href="/#${chapter}"]`).first().click();
    await settled(page);
    const position = await page.evaluate((slug) => {
      const element = document.getElementById(slug)!;
      return { scroll: window.scrollY, target: element.offsetTop };
    }, chapter);
    expect(Math.abs(position.scroll - position.target)).toBeLessThan(80);
  });
}

test("open museum dialog is cleaned up by route navigation", async ({
  page,
}) => {
  await page.goto("/archive");
  await page.locator('a[href^="/archive/sauropod"]').first().click();
  await settled(page);
  await page.locator("[data-species-hotspot]").first().click();
  await expect(page.locator("[data-museum-dialog]")).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/archive$/);
  await settled(page);
  await expect(page.locator("[data-museum-dialog]")).toHaveCount(0);
  await page.mouse.wheel(0, 600);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
});

test("leaving expedition releases its canvas scenes", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "Archive" })
    .click();
  await settled(page);
  await expect(page.locator("#main canvas")).toHaveCount(0);
  await expect(page.locator("[class*='chapterNav']")).toHaveCount(0);
});

test("failed destination image and resize cannot strand the transition", async ({
  page,
}) => {
  await page.route(
    "**/assets-optimized/scene-06/s06-trex-master.webp",
    async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.abort();
    },
  );
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "Archive" })
    .click();
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(page).toHaveURL(/\/archive$/);
  await settled(page);
  await expect(
    page.getByRole("heading", { name: /PREHISTORIC ARCHIVE/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(769);
});

for (const [width, height] of [
  [1920, 1080],
  [1600, 900],
  [1440, 900],
  [1280, 720],
  [1024, 768],
  [768, 1024],
  [390, 844],
] as const) {
  test(`transition covers ${width} × ${height} without overflow`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/archive");
    if (width <= 1000)
      await page.getByRole("button", { name: "Open menu" }).click();
    await page
      .getByRole("navigation", { name: "Primary navigation" })
      .getByRole("link", { name: "About" })
      .click();
    await expect(page).toHaveURL(/\/about$/);
    await settled(page);
    const widthActual = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(widthActual).toBeLessThanOrEqual(width + 1);
  });
}
