import { expect, test, type Page } from "./ready";

const chapters = [
  ["dawn-of-titans", "Dawn of Titans"],
  ["the-ancient-forest", "The Ancient Forest"],
  ["masters-of-the-sky", "Masters of the Sky"],
  ["river-of-armor", "River of Armor"],
  ["into-the-depths", "Into the Depths"],
  ["the-king-of-the-cretaceous", "The King of the Cretaceous"],
] as const;

const retired = ["the-plated-world", "the-hunt", "the-final-encounter"];

async function seek(page: Page, slug: string) {
  await page.evaluate((target) => {
    const section = document.getElementById(target)!;
    window.scrollTo({ top: section.offsetTop, behavior: "instant" });
  }, slug);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThanOrEqual(0);
}

test("six ordered chapters, counters, archive and navigation fit the target viewports", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("main > section[id]")).toHaveCount(6);
  expect(
    await page
      .locator("main > section[id]")
      .evaluateAll((nodes) => nodes.map((node) => node.id)),
  ).toEqual(chapters.map(([slug]) => slug));
  for (const [index, [slug]] of chapters.entries()) {
    const indicator = await page
      .locator(`#${slug} [data-chapter-indicator]`)
      .textContent();
    expect(indicator?.replace(/\D/g, "")).toBe(
      `${String(index + 1).padStart(2, "0")}06`,
    );
  }
  for (const slug of retired)
    await expect(page.locator(`#${slug}`)).toHaveCount(0);

  const sidebar = page.getByRole("navigation", { name: "Chapters" });
  await expect(sidebar.getByRole("link")).toHaveCount(6);
  expect(
    await sidebar
      .getByRole("link")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href"))),
  ).toEqual(chapters.map(([slug]) => `#${slug}`));

  await page.goto("/archive", { waitUntil: "domcontentloaded" });
  await expect(page.locator("[data-species]")).toHaveCount(9);
  await expect(
    page.getByRole("link", { name: /Explore chapter 0[1-6] · .+/ }),
  ).toHaveCount(9);

  await page.goto("/#river-of-armor", { waitUntil: "domcontentloaded" });
  await expect(page.locator('[data-scene="04"]')).toHaveAttribute(
    "data-ready",
    "true",
  );
  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [768, 1024],
    [390, 844],
    [440, 956],
  ]) {
    await test.step(`${width} × ${height}`, async () => {
      await page.setViewportSize({ width, height });
      if (width <= 700) {
        await page.getByRole("button", { name: "Open menu" }).click();
        const mobile = page.getByRole("navigation", {
          name: "Mobile chapters",
        });
        await expect(mobile.getByRole("link")).toHaveCount(6);
        expect(await mobile.locator("a strong").allTextContents()).toEqual(
          chapters.map(([, title]) => title),
        );
        expect(
          await mobile.getByRole("link").evaluateAll((links) =>
            links.map((link) => ({
              index: link.querySelector("span")?.textContent,
              href: link.getAttribute("href"),
            })),
          ),
        ).toEqual(
          chapters.map(([slug], index) => ({
            index: String(index + 1).padStart(2, "0"),
            href: `/#${slug}`,
          })),
        );
        await page.getByRole("button", { name: "Close menu" }).click();
      } else {
        await expect(sidebar.getByRole("link")).toHaveCount(6);
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(1);
    });
  }
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .getByRole("navigation", { name: "Mobile chapters" })
    .getByRole("link", { name: /Into the Depths/ })
    .click();
  await expect(page).toHaveURL(/#into-the-depths$/);
  await expect(page.locator("#into-the-depths")).toBeVisible();
});

test("actual document scroll drives six-chapter progress and the river hands off to the ocean", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({
        motionEnabled: false,
        quality: "light",
        soundEnabled: false,
        volume: 0.7,
      }),
    ),
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const sidebar = page.getByRole("navigation", { name: "Chapters" });
  for (const [slug, title] of chapters) {
    await seek(page, slug);
    await expect(
      sidebar.getByRole("link", { name: new RegExp(`^0[1-6] · ${title}$`) }),
    ).toHaveAttribute("aria-current", "location");
    await expect
      .poll(() =>
        page.evaluate(() => {
          const progress = document.querySelector<HTMLElement>(
            '[aria-label="Expedition progress"] span',
          )!;
          const actual = Number(
            progress.style.transform.match(/scaleX\(([^)]+)\)/)?.[1],
          );
          const max = Math.max(
            1,
            document.documentElement.scrollHeight - innerHeight,
          );
          return Math.abs(actual - scrollY / max);
        }),
      )
      .toBeLessThan(0.02);
  }
  await page.evaluate(() =>
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    }),
  );
  await expect
    .poll(() =>
      page.evaluate(() =>
        Number(
          document
            .querySelector<HTMLElement>(
              '[aria-label="Expedition progress"] span',
            )!
            .style.transform.match(/scaleX\(([^)]+)\)/)?.[1],
        ),
      ),
    )
    .toBeGreaterThan(0.99);
  await page.evaluate(() => {
    const river = document.getElementById("river-of-armor")!;
    window.scrollTo({
      top: river.offsetTop + river.offsetHeight - innerHeight / 2,
      behavior: "instant",
    });
  });
  await expect(page.locator("#into-the-depths")).toBeVisible();
  await expect(page.locator("#the-plated-world")).toHaveCount(0);
  await seek(page, "river-of-armor");
  await expect(page.locator('[data-scene="04"]')).toBeVisible();
});

test("direct and retired hashes keep settings and discoveries without phantom chapters", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("migration-test-seeded")) return;
    localStorage.setItem(
      "primal.discovery.v1",
      JSON.stringify({
        version: 1,
        discoveredNoteIds: ["s01-neck", "s04-ecosystem"],
        exploredChapterIds: [1, 4, 7, 8],
      }),
    );
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({
        motionEnabled: false,
        quality: "light",
        soundEnabled: false,
        volume: 0.7,
      }),
    );
    sessionStorage.setItem("migration-test-seeded", "true");
  });
  await page.goto("/#into-the-depths", { waitUntil: "domcontentloaded" });
  await expect(
    page.locator("#into-the-depths [data-chapter-indicator]"),
  ).toContainText("05 / 06");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("#into-the-depths")).toBeVisible();
  const stored = await page.evaluate(() => ({
    progress: JSON.parse(localStorage.getItem("primal.discovery.v1")!),
    preferences: JSON.parse(localStorage.getItem("primal-preferences")!),
  }));
  expect(stored.progress.discoveredNoteIds).toEqual([
    "s01-neck",
    "s04-ecosystem",
  ]);
  expect(stored.preferences.motionEnabled).toBe(false);
  expect(stored.preferences.quality).toBe("light");
  for (const slug of retired) {
    await page.goto(`/#${slug}`, { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("#dawn-of-titans")).toBeVisible();
  }
  await page.goto("/#the-king-of-the-cretaceous", {
    waitUntil: "domcontentloaded",
  });
  await expect(
    page.locator("#the-king-of-the-cretaceous [data-chapter-indicator]"),
  ).toContainText("06 / 06");
});
