import { expect, test } from "./ready";
import { clickProjectedMarker } from "./click-projected-marker";

async function seekExploration(
  page: import("@playwright/test").Page,
  scene: import("@playwright/test").Locator,
) {
  await expect
    .poll(async () => {
      await scene.evaluate((node) => {
        window.scrollTo({
          top:
            (node as HTMLElement).offsetTop +
            (node.clientHeight - innerHeight) * 0.65,
          behavior: "instant",
        });
      });
      await page.waitForTimeout(75);
      return Number(await scene.getAttribute("data-progress"));
    })
    .toBeGreaterThan(60);
}

async function goToExploration(
  page: import("@playwright/test").Page,
  width: number,
  height: number,
) {
  await page.setViewportSize({ width, height });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const scene = page.locator("#dawn-of-titans");
  await expect(scene).toHaveAttribute("data-timeline-ready", "true");
  await page.waitForLoadState("load");
  await page.waitForTimeout(500); // Let post-navigation scroll restoration settle.
  await seekExploration(page, scene);
  await expect
    .poll(() =>
      page
        .locator('[data-hotspot="s01-neck"]')
        .evaluate((node) => node.getBoundingClientRect().left),
    )
    .toBeGreaterThan(100);
  return scene;
}

test("discoveries, journal, comparison and scroll position work together", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("button", { name: "Compare Scale" })).toHaveCount(
    0,
  );
  const scene = page.locator("#dawn-of-titans");
  await expect(scene).toHaveAttribute("data-timeline-ready", "true");
  const distance = await scene.evaluate(
    (node) => node.clientHeight - innerHeight,
  );
  await seekExploration(page, scene);
  await expect(
    page.getByRole("button", { name: "Compare Scale" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Expedition Journal" }).click();
  await expect(
    page.getByRole("progressbar", { name: "Chapter discoveries" }),
  ).toHaveAttribute("aria-valuenow", "0");
  await expect(
    page.getByRole("dialog", { name: "Expedition Journal" }).locator("li img"),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  const before = await page.evaluate(() => scrollY);
  const neck = page.getByRole("button", { name: "Explore long neck" });
  await expect(neck).toBeVisible();
  await clickProjectedMarker(page, neck);
  const note = page.getByRole("dialog", { name: "Field Note" });
  await expect(note).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator('[data-hotspot="s01-neck"]')
        .evaluate((node) => node.hasAttribute("hidden")),
    )
    .toBe(false);
  await expect
    .poll(() =>
      page
        .locator('[data-hotspot="s01-anatomy"]')
        .evaluate((node) => node.hasAttribute("hidden")),
    )
    .toBe(true);
  await expect(
    note.getByRole("heading", { name: "A neck built for reach" }),
  ).toBeVisible();
  await expect(note.getByText("Saved to journal")).toBeVisible();
  await note.getByRole("button", { name: "Next" }).click();
  await expect(
    note.getByRole("heading", { name: "Built to be enormous" }),
  ).toBeVisible();
  await note.getByRole("button", { name: "Back to scene" }).click();
  await expect
    .poll(() => page.evaluate(() => scrollY))
    .toBeGreaterThan(before - 8);
  await expect
    .poll(() => page.evaluate(() => scrollY))
    .toBeLessThan(before + 8);

  await page.getByRole("button", { name: "Expedition Journal" }).click();
  const journal = page.getByRole("dialog", { name: "Expedition Journal" });
  await expect(journal.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "2",
  );
  await expect(
    journal.getByRole("progressbar").locator("span"),
  ).toHaveAttribute("style", "width: 50%;");
  await expect(journal.getByText("Keep exploring.")).toBeVisible();
  await expect(journal.locator("li img")).toHaveCount(2);
  await journal
    .getByRole("button", { name: /Four pillars of strength/ })
    .click();
  await expect(
    note.getByRole("heading", { name: "Four pillars of strength" }),
  ).toBeVisible();
  await expect(note.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Compare Scale" }).click();
  const compare = page.getByRole("dialog", { name: "Compare Scale" });
  await expect(compare.getByText("How big was a giant?")).toBeVisible();
  await expect(compare.locator('[data-scale-mode="human"]')).toBeVisible();
  await expect(compare.getByText("1.75 m · human height")).toBeVisible();
  await compare.getByRole("button", { name: "Bus" }).click();
  await expect(compare.locator('[data-scale-mode="bus"]')).toBeVisible();
  await expect(compare.getByText("12 m · bus length")).toBeVisible();
  await expect(compare.getByText("26 m · Diplodocus length")).toBeVisible();
  await page.keyboard.press("Escape");

  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("primal.discovery.v1") || "null"),
  );
  expect(stored.discoveredNoteIds).toEqual([
    "s01-neck",
    "s01-anatomy",
    "s01-support",
  ]);
  expect(stored.exploredChapterIds).toEqual([]);
  await page.reload({ waitUntil: "domcontentloaded" });
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("primal.discovery.v1") || "null")
          .discoveredNoteIds,
    ),
  ).toEqual(["s01-neck", "s01-anatomy", "s01-support"]);
  await page.goto("/archive", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/\/archive$/);
  await goToExploration(page, 1440, 900);
  await page.getByRole("button", { name: "Expedition Journal" }).click();
  await page
    .getByRole("dialog", { name: "Expedition Journal" })
    .getByRole("button", { name: /A world before flowers/ })
    .click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Expedition Journal" }).click();
  await expect(
    page.getByRole("progressbar", { name: "Chapter discoveries" }),
  ).toHaveAttribute("aria-valuenow", "4");
  await expect(page.getByText("All discoveries collected.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("dialog", { name: "Expedition Journal" }),
  ).toHaveCount(0);
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("primal.discovery.v1") || "null")
          .discoveredNoteIds.length,
    ),
  ).toBe(4);
  await expect(scene).toHaveAttribute("data-timeline-ready", "true");
  await page.mouse.wheel(0, 2000);
  await expect
    .poll(async () => Number(await scene.getAttribute("data-progress")))
    .toBeGreaterThan(92);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("primal.discovery.v1") || "null")
            .exploredChapterIds,
      ),
    )
    .toEqual([1]);
  await expect(page.getByRole("button", { name: "Compare Scale" })).toHaveCount(
    0,
  );
  await expect
    .poll(() => page.evaluate(() => scrollY))
    .toBeGreaterThan(distance + 1400);
  await page.mouse.wheel(0, -2000);
  await expect
    .poll(async () => Number(await scene.getAttribute("data-progress")))
    .toBeGreaterThan(55);
  await expect
    .poll(async () => Number(await scene.getAttribute("data-progress")))
    .toBeLessThan(89);
  await expect(
    page.getByRole("button", { name: "Compare Scale" }),
  ).toBeVisible();
  await page.mouse.wheel(0, -2000);
  await expect(page.getByRole("button", { name: "Compare Scale" })).toHaveCount(
    0,
  );
});

test("projected hotspots stay on the animal and keep their screen size", async ({
  page,
}) => {
  await goToExploration(page, 1440, 900);
  const sample = () =>
    page.evaluate(() => {
      const hero = document
        .querySelector('[data-layer="sauropod-hero"] img')!
        .getBoundingClientRect();
      const marker = document
        .querySelector('[data-hotspot="s01-neck"]')!
        .getBoundingClientRect();
      return {
        errorX: Math.abs(
          marker.left + marker.width / 2 - (hero.left + hero.width * 0.715),
        ),
        errorY: Math.abs(
          marker.top + marker.height / 2 - (hero.top + hero.height * 0.36),
        ),
        size: marker.width,
      };
    });
  const first = await sample();
  expect(first.errorX).toBeLessThan(3);
  expect(first.errorY).toBeLessThan(3);
  await page.mouse.move(1330, 760);
  await page.waitForTimeout(400);
  const second = await sample();
  expect(second.errorX).toBeLessThan(3);
  expect(second.errorY).toBeLessThan(3);
  expect(Math.abs(second.size - first.size)).toBeLessThan(0.1);
  const anatomy = page.locator('[data-hotspot="s01-anatomy"]');
  await anatomy.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("dialog", { name: "Field Note" }).getByRole("heading", {
      name: "Built to be enormous",
    }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(anatomy).toBeFocused();
});

test("mobile hotspots and centered panels remain usable", async ({ page }) => {
  await goToExploration(page, 390, 844);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  for (const id of ["s01-neck", "s01-anatomy", "s01-support", "s01-habitat"])
    await expect(page.locator(`[data-hotspot="${id}"]`)).toBeVisible();
  await page.getByRole("button", { name: "Explore jurassic habitat" }).click();
  const note = page.getByRole("dialog", { name: "Field Note" });
  await expect(
    note.getByRole("heading", { name: "A world before flowers" }),
  ).toBeVisible();
  await expect(page.locator('[data-dialog-phase="open"]')).toBeVisible();
  const box = await note.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(844 * 0.87);
  expect(box!.height).toBeLessThanOrEqual(844 * 0.94);
  expect(box!.y).toBeGreaterThan(10);
  expect(box!.y + box!.height).toBeLessThan(834);
  await expect(note.getByRole("button", { name: "Close" })).toBeVisible();
  await expect(note.getByRole("button", { name: "Previous" })).toBeVisible();
  await expect(
    note.getByRole("button", { name: "Back to scene" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Explore jurassic habitat" }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Expedition Journal" }).click();
  await expect(
    page.getByRole("progressbar", { name: "Chapter discoveries" }),
  ).toHaveAttribute("aria-valuenow", "1");
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("dialog", { name: "Expedition Journal" }),
  ).toHaveCount(0);
  await page.setViewportSize({ width: 768, height: 1024 });
  await page
    .locator("#dawn-of-titans")
    .evaluate((node) =>
      window.scrollTo(0, (node.clientHeight - innerHeight) * 0.65),
    );
  for (const id of ["s01-neck", "s01-anatomy", "s01-support", "s01-habitat"])
    await expect(page.locator(`[data-hotspot="${id}"]`)).toBeVisible();
});
