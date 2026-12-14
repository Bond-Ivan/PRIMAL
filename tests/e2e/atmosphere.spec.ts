import { expect, test, type Page } from "./ready";

async function seekChapter(page: Page, id: string, progress = 0.2) {
  if (
    (await page.locator("#dawn-of-titans").getAttribute("data-motion")) ===
    "enabled"
  )
    await expect(page.locator("#dawn-of-titans")).toHaveAttribute(
      "data-timeline-ready",
      "true",
    );
  await page.waitForTimeout(400);
  await page.evaluate(
    ({ id, progress }) => {
      const section = document.querySelector<HTMLElement>(
        `[data-scene="${id}"]`,
      )!;
      scrollTo(
        0,
        section.offsetTop + (section.offsetHeight - innerHeight) * progress,
      );
    },
    { id, progress },
  );
  await expect
    .poll(async () =>
      Number(
        await page
          .locator(`[data-scene="${id}"]`)
          .getAttribute("data-progress"),
      ),
    )
    .toBeGreaterThan(progress * 100 - 2);
}

test("forest keeps one three-plane renderer through scroll, resize and a field note", async ({
  page,
}) => {
  await page.goto("/");
  await seekChapter(page, "02", 0.74);
  const atmosphere = page.locator("[data-flying-leaves]");
  await expect(atmosphere).toHaveAttribute("data-atmosphere-preset", "forest");
  await expect(atmosphere).toHaveAttribute("data-active-count", "9");
  for (const plane of ["far", "middle", "foreground"])
    expect(
      await atmosphere.locator(`[data-leaf-plane="${plane}"]`).count(),
    ).toBeGreaterThan(0);
  await expect(atmosphere).toHaveAttribute("data-running", "true");
  const leaf = atmosphere.locator('[data-leaf-id="1"]');
  const before = await leaf.getAttribute("style");
  await page.waitForTimeout(300);
  expect(await leaf.getAttribute("style")).not.toBe(before);
  await page.getByRole("button", { name: /FIELD NOTES/ }).click();
  await expect(page.getByRole("dialog", { name: "Field Note" })).toBeVisible();
  await expect(atmosphere).toHaveAttribute("data-suspended", "true");
  await page.keyboard.press("Escape");
  await expect(atmosphere).toHaveAttribute("data-suspended", "false");
  await expect(atmosphere).toHaveAttribute("data-running", "true");
  await page.mouse.move(1200, 400);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(atmosphere).toHaveAttribute("data-active-count", "5");
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
});

test("river submergence and incompatible chapters remove airborne leaves", async ({
  page,
}) => {
  await page.goto("/");
  await seekChapter(page, "04", 0.2);
  const atmosphere = page.locator("[data-flying-leaves]");
  await expect(atmosphere).toHaveAttribute("data-atmosphere-preset", "river");
  await expect(atmosphere).toHaveAttribute("data-active-count", "2");
  await seekChapter(page, "04", 0.94);
  await expect
    .poll(async () => atmosphere.getAttribute("data-dormant"))
    .toBe("true");
  await seekChapter(page, "05", 0.2);
  await expect(atmosphere).toHaveAttribute("data-atmosphere-preset", "none");
  await expect(atmosphere).toHaveAttribute("data-active-count", "0");
});

test("page transitions reuse the pool and reduced motion disables it", async ({
  page,
}) => {
  await page.goto("/archive");
  const atmosphere = page.locator("[data-flying-leaves]");
  await expect(atmosphere).toHaveAttribute("data-atmosphere-preset", "archive");
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "About" })
    .click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(atmosphere).toHaveCount(1);
  await expect(atmosphere).toHaveAttribute("data-atmosphere-preset", "about");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(atmosphere).toHaveCount(0);
});
