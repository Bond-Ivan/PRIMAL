import { expect, test } from "./ready";
import { speciesRegistry } from "../../src/archive/species";

const chapterLinks = [
  ["Dawn of Titans", "dawn-of-titans"],
  ["The Ancient Forest", "the-ancient-forest"],
  ["Masters of the Sky", "masters-of-the-sky"],
  ["River of Armor", "river-of-armor"],
  ["Into the Depths", "into-the-depths"],
  ["The King of the Cretaceous", "the-king-of-the-cretaceous"],
] as const;

test("About presents the project and connects every chapter", async ({
  page,
}) => {
  await page.goto("/about");
  await expect(
    page.getByRole("heading", { name: /the world before us/i }),
  ).toBeVisible();
  for (const title of [
    /the past is not silent/i,
    /six worlds/i,
    /look closer/i,
    /evidence gives imagination direction/i,
    /built in layers/i,
    /built with curiosity/i,
    /the past is still waiting/i,
  ])
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  for (const [index, [title, slug]] of chapterLinks.entries()) {
    await expect(
      page.getByRole("link", {
        name: new RegExp(`^0${index + 1}.*${title}$`, "i"),
      }),
    ).toHaveAttribute("href", `/#${slug}`);
  }
  await expect(
    page.getByText(
      `${speciesRegistry.length.toString().padStart(2, "0")} archive exhibits`,
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /explore the archive/i }).last(),
  ).toHaveAttribute("href", "/archive");
  await expect(
    page.getByRole("link", { name: /begin the expedition/i }),
  ).toHaveAttribute("href", "/");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: /the world before us/i }),
  ).toBeVisible();
});

test("gallery and final action land at their expedition positions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [index, [title, slug]] of chapterLinks.entries()) {
    await page.goto("/about");
    await page
      .getByRole("link", { name: new RegExp(`^0${index + 1}.*${title}$`, "i") })
      .click();
    await expect(page).toHaveURL(new RegExp(`#${slug}$`));
    await expect
      .poll(async () =>
        Math.abs(
          await page
            .locator(`#${slug}`)
            .evaluate((element) => element.getBoundingClientRect().top),
        ),
      )
      .toBeLessThan(2);
  }
  await page.goto("/about");
  await page.getByRole("link", { name: /begin the expedition/i }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(2);
});

test("the scene demonstration responds to keyboard and touch-capable controls", async ({
  page,
}) => {
  await page.goto("/about");
  const layered = page.getByRole("button", { name: "Layered view" });
  await layered.focus();
  await page.keyboard.press("Enter");
  await expect(layered).toHaveAttribute("aria-pressed", "true");
  for (const plane of [
    "Base environment",
    "Atmospheric effects",
    "Distant elements",
    "Subject",
    "Foreground elements",
  ]) {
    await expect(page.getByText(plane, { exact: true })).toBeVisible();
  }
  await expect(
    page.getByRole("img", { name: /separated image planes/i }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Composite view" }).click();
  await expect(layered).toHaveAttribute("aria-pressed", "false");
});

test("footer scientific sources link opens the About references", async ({
  page,
}) => {
  await page.goto("/archive");
  await page
    .getByRole("navigation", { name: "Footer navigation" })
    .getByRole("link", { name: "Scientific sources" })
    .click();
  await expect(page).toHaveURL(/\/about#scientific-sources$/);
  await expect(
    page.getByRole("heading", { name: "Selected scientific references" }),
  ).toBeInViewport();
});

for (const [width, height] of [
  [1920, 1080],
  [1600, 900],
  [1440, 900],
  [1280, 720],
  [1024, 768],
  [768, 1024],
  [390, 844],
]) {
  test(`About fits ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/about");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    await expect(
      page.getByRole("button", { name: "Layered view" }),
    ).toBeVisible();
  });
}

test("reduced motion preserves content and navigation history", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/archive");
  await page.getByRole("link", { name: "About", exact: true }).first().click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(
    page.getByRole("heading", { name: /the world before us/i }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Layered view" }).click();
  const subjectTransform = await page
    .getByRole("img", { name: /separated image planes/i })
    .locator("img")
    .nth(4)
    .evaluate((image) => getComputedStyle(image).transform);
  expect(subjectTransform).not.toBe("none");
  await page.goBack();
  await expect(page).toHaveURL(/\/archive$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/about$/);
});
