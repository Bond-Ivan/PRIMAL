import { expect, test } from "./ready";

test("Dawn idle camera holds its grounded world under museum panels and respects Motion off", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const scene = page.locator("#dawn-of-titans");
  await expect(scene).toHaveAttribute("data-timeline-ready", "true");
  const idle = scene.locator('[data-idle-camera="dawn"]');
  await expect
    .poll(async () => Number(await idle.getAttribute("data-idle-frame")))
    .toBeGreaterThan(5);
  const before = await idle.getAttribute("style");
  await page.waitForTimeout(450);
  expect(await idle.getAttribute("style")).not.toBe(before);
  await page.evaluate(() => {
    const section = document.querySelector<HTMLElement>("#dawn-of-titans")!;
    scrollTo(
      0,
      section.offsetTop + (section.offsetHeight - innerHeight) * 0.62,
    );
  });
  await expect(scene).toHaveAttribute(
    "data-phase",
    /Dawn of Titans|Meet the Giant/,
  );
  await page.getByRole("button", { name: /field note/i }).click();
  await expect(page.getByRole("dialog", { name: "Field Note" })).toBeVisible();
  const paused = await idle.getAttribute("style");
  await page.waitForTimeout(350);
  expect(await idle.getAttribute("style")).toBe(paused);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Field Note" })).toHaveCount(0);
  await page.addInitScript(() =>
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({ motionEnabled: false, quality: "light" }),
    ),
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(scene).toHaveAttribute("data-motion", "off");
  await expect(scene.locator('[data-idle-camera="dawn"]')).toHaveCSS(
    "transform",
    "none",
  );
});
