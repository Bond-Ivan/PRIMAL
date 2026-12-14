import { expect, test } from "./ready";

const exhibits = [
  ["sauropod", "Sauropod"],
  ["dryosaurus", "Dryosaurus"],
  ["ornitholestes", "Ornitholestes"],
  ["glyptops", "Glyptops"],
  ["pterosaur", "Pterosaur"],
  ["triceratops", "Triceratops"],
  ["ancient-crocodilian", "Ancient crocodilian"],
  ["mosasaur", "Mosasaur"],
  ["tyrannosaurus-rex", "Tyrannosaurus rex"],
] as const;

for (const [slug, name] of exhibits) {
  test(`${slug} is a complete, responsive museum exhibit`, async ({ page }) => {
    await page.goto(`/archive/${slug}`);
    await expect(page.locator(`[data-species-detail="${slug}"]`)).toBeVisible();
    await expect(
      page.getByRole("heading", { name, exact: true, level: 1 }),
    ).toBeVisible();
    for (const section of [
      "Scientific profile",
      "Anatomy & discoveries",
      "Compare scale",
      "Ancient habitat",
      "Evidence",
      "Continue exploring",
    ]) {
      await expect(
        page.getByText(new RegExp(section, "i")).first(),
      ).toBeAttached();
    }
    const hero = page
      .locator(`[data-species-detail="${slug}"] section`)
      .first();
    await expect(hero.locator("img").last()).toHaveJSProperty(
      "complete",
      true,
      { timeout: 15_000 },
    );
    expect(
      await hero
        .locator("img")
        .last()
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    ).toBeGreaterThan(0);
    await page
      .locator(`[data-species-detail="${slug}"]`)
      .getByRole("heading", { name: /look closer/i })
      .scrollIntoViewIfNeeded();
    const hotspot = page.locator("[data-species-hotspot]").first();
    await expect(hotspot).toBeVisible();
    if (slug === "dryosaurus") {
      const diet = page.locator(
        '[data-species-hotspot="forest-dryosaurus-diet"]',
      );
      expect(
        await diet.evaluate((button) => (button as HTMLElement).style.left),
      ).toBe("8%");
      expect(
        await diet.evaluate((button) => (button as HTMLElement).style.top),
      ).toBe("19%");
    }
    await hotspot.click();
    await expect(page.locator("[data-museum-dialog]")).toBeVisible();
    await expect(page.locator("[data-note-id]")).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();
    await expect(page.locator("[data-museum-dialog]")).toHaveCount(0);
    for (const [width, height] of [
      [1440, 900],
      [768, 1024],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(1);
      await expect(
        page.getByRole("heading", { name, exact: true, level: 1 }),
      ).toBeAttached();
    }
  });
}

test("archive filters survive visiting an exhibit and browser history", async ({
  page,
}) => {
  await page.goto("/archive");
  await page
    .getByRole("searchbox", { name: "Search the collection" })
    .fill("glyptops");
  await expect(page.locator("[data-species]")).toHaveCount(1);
  await page.getByRole("link", { name: /Explore exhibit/ }).click();
  await expect(page).toHaveURL(/\/archive\/glyptops/);
  await page.getByRole("link", { name: /Prehistoric Archive/ }).click();
  await expect(
    page.getByRole("searchbox", { name: "Search the collection" }),
  ).toHaveValue("glyptops");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
  await page.goBack();
  await expect(page.locator('[data-species-detail="glyptops"]')).toBeVisible();
});

test("unknown exhibit slug uses 404", async ({ page }) => {
  await page.goto("/archive/unknown-species");
  await expect(
    page.getByRole("heading", { name: "This path has vanished" }),
  ).toBeVisible();
});

test("notes award progress once, navigate within a scrolling dialog, and respect reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/archive/tyrannosaurus-rex");
  expect(
    await page.evaluate(() => localStorage.getItem("primal.discovery.v1")),
  ).toBeNull();
  const first = page.locator("[data-species-hotspot]").first();
  await first.click();
  await expect(page.locator("[data-note-id]")).toHaveAttribute(
    "data-note-id",
    "s06-skull",
  );
  const saved = () =>
    page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("primal.discovery.v1")!)
          .discoveredNoteIds as string[],
    );
  await expect.poll(saved).toContain("s06-skull");
  const body = page.locator("[data-dialog-body]");
  await body.evaluate((node) => {
    node.scrollTop = 100;
  });
  await page.getByRole("button", { name: /Next/ }).click();
  await expect(page.locator("[data-note-id]")).toHaveAttribute(
    "data-note-id",
    "s06-teeth",
  );
  expect(await body.evaluate((node) => node.scrollTop)).toBe(0);
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.locator("[data-museum-dialog]")).toHaveCount(0);
  await expect(first).toBeFocused();
  await first.click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.locator("[data-museum-dialog]")).toHaveCount(0);
  expect((await saved()).filter((id) => id === "s06-skull")).toHaveLength(1);
  expect(
    await page
      .locator('[class*="heroEnvironment"] img')
      .evaluate((img) => getComputedStyle(img).transform),
  ).toBe("none");
});

test("a species exhibit fits all seven acceptance viewports", async ({
  page,
}) => {
  await page.goto("/archive/tyrannosaurus-rex");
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
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
});

test("dense anatomy markers remain individually tappable on a phone", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const slug of ["pterosaur", "tyrannosaurus-rex"]) {
    await page.goto(`/archive/${slug}`);
    const markers = page.locator("[data-species-hotspot]");
    const count = await markers.count();
    for (let index = 0; index < count; index++) {
      const marker = markers.nth(index);
      const noteId = await marker.getAttribute("data-species-hotspot");
      await marker.click({ timeout: 5_000 });
      await expect(page.locator("[data-note-id]")).toHaveAttribute(
        "data-note-id",
        noteId!,
      );
      await page.getByRole("button", { name: "Close" }).click();
      await expect(page.locator("[data-museum-dialog]")).toHaveCount(0);
    }
  }
});
