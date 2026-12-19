import { expect, test } from "./ready";

test("archive searches, filters, resets and links to the expedition", async ({
  page,
}) => {
  await page.goto("/archive");
  await expect(
    page.getByRole("heading", { name: /Prehistoric Archive/i }),
  ).toBeVisible();
  await expect(page.locator("[data-species]")).toHaveCount(9);
  await page
    .getByRole("searchbox", { name: "Search the collection" })
    .fill("  tyrannosaurus   rex ");
  await expect(page.locator("[data-species]")).toHaveCount(1);
  await expect(
    page.locator("[data-species='tyrannosaurus-rex']"),
  ).toBeVisible();
  await page.getByRole("combobox", { name: "Group", exact: true }).click();
  await page.getByRole("option", { name: "Turtle", exact: true }).click();
  await expect(page.getByText("No specimens found.")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("0 exhibits found");
  await page.getByRole("button", { name: "Clear search and filters" }).click();
  await expect(page.locator("[data-species]")).toHaveCount(9);
  await page.getByRole("combobox", { name: "Period", exact: true }).click();
  await page
    .getByRole("option", { name: "Late Jurassic", exact: true })
    .click();
  await page.getByRole("combobox", { name: "Habitat", exact: true }).click();
  await page.getByRole("option", { name: "Freshwater", exact: true }).click();
  await expect(page.locator("[data-species]")).toHaveCount(1);
  await expect(page.locator("[data-species='glyptops']")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  const link = page
    .locator("[data-species='tyrannosaurus-rex']")
    .getByRole("link", { name: /Explore chapter 06 · Tyrannosaurus rex/ });
  await expect(link).toHaveAttribute("href", "/#the-king-of-the-cretaceous");
});

test("archive reads existing journal progress without changing it", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "primal.discovery.v1",
      JSON.stringify({
        version: 1,
        discoveredNoteIds: ["forest-glyptops", "s06-skull"],
        exploredChapterIds: [2, 6],
      }),
    ),
  );
  await page.goto("/archive");
  await expect(page.locator("[data-species='glyptops']")).toContainText(
    "01 / 01 field notes saved",
  );
  await expect(
    page.locator("[data-species='tyrannosaurus-rex']"),
  ).toContainText("01 / 07 field notes saved");
  await expect(page.locator("[data-species='dryosaurus']")).toContainText(
    "00 / 02 field notes saved",
  );
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("primal.discovery.v1")!)
          .discoveredNoteIds,
    ),
  ).toEqual(["forest-glyptops", "s06-skull"]);
});

test("navigation releases expedition scenes and restores chapters and bridges", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("main > section[id]")).toHaveCount(6);
  await expect(page.locator("[data-interchapter-transition]")).toHaveCount(5);
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "Archive" })
    .click();
  await expect(page).toHaveURL(/\/archive$/);
  await expect(page.locator("main > section[id]")).toHaveCount(0);
  await expect(page.locator("[data-interchapter-transition]")).toHaveCount(0);
  await expect(page.locator("main canvas")).toHaveCount(0);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await page.goBack();
  await expect(page.locator("main > section[id]")).toHaveCount(6);
  await expect(page.locator("[data-interchapter-transition]")).toHaveCount(5);
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "Archive" })
    .click();
  await page
    .locator("[data-species='tyrannosaurus-rex']")
    .getByRole("link", { name: /Explore chapter 06 · Tyrannosaurus rex/ })
    .click();
  await expect(page).toHaveURL(/#the-king-of-the-cretaceous$/);
  await expect(page.locator("#the-king-of-the-cretaceous")).toBeAttached();
});

test("archive stays readable across required viewports and reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/archive");
  for (const [width, height] of [
    [1920, 1080],
    [1600, 900],
    [1440, 900],
    [1280, 720],
    [1024, 768],
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(
      page.getByRole("heading", { name: /Prehistoric Archive/i }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
    await expect(
      page.getByRole("searchbox", { name: "Search the collection" }),
    ).toBeAttached();
  }
  expect(
    Number.parseFloat(
      await page
        .locator("[data-species='dryosaurus'] img")
        .evaluate((img) => getComputedStyle(img).transitionDuration),
    ),
  ).toBeLessThan(0.001);
});
