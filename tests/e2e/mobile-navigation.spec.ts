import { expect, test } from "./ready";

test("mobile navigation locks background wheel, touch and keys through exit", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#into-the-depths", { waitUntil: "domcontentloaded" });
  await expect(page.locator('[data-scene="05"]')).toHaveAttribute(
    "data-ready",
    "true",
  );
  await page.evaluate(() => {
    const scene = document.getElementById("into-the-depths")!;
    scrollTo({ top: scene.offsetTop + 300, behavior: "instant" });
  });
  await page.waitForTimeout(350);
  const before = await page.evaluate(() => scrollY);
  const trigger = page.getByRole("button", { name: "Open menu" });
  await trigger.click();
  const panel = page.locator("[data-mobile-menu-panel]");
  await expect(panel).toBeVisible();
  const closeButton = page.getByRole("button", { name: "Close menu" });
  await expect(closeButton).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    page
      .getByRole("navigation", { name: "Mobile chapters" })
      .getByRole("link")
      .last(),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(closeButton).toBeFocused();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await page.mouse.move(5, 420);
  await page.mouse.wheel(0, 650);
  await page.keyboard.press("PageDown");
  const touchPrevented = await page.evaluate(() => {
    const backdrop = document.querySelector("[data-mobile-menu] > div")!;
    const event = new Event("touchmove", { bubbles: true, cancelable: true });
    backdrop.dispatchEvent(event);
    return event.defaultPrevented;
  });
  expect(touchPrevented).toBe(true);
  await page.waitForTimeout(180);
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(
    2,
  );
  await page.getByRole("button", { name: "Close menu" }).click();
  await expect(panel).toHaveAttribute("data-closing", "true");
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await page.mouse.wheel(0, 500);
  await expect(panel).toHaveCount(0);
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(
    2,
  );
  await expect(trigger).toBeFocused();
  await page.mouse.wheel(0, 500);
  await expect
    .poll(() => page.evaluate(() => scrollY))
    .toBeGreaterThan(before + 20);
});

test("mobile menu supports inner scrolling, backdrop close and chapter navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 600 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Open menu" }).click();
  const panel = page.locator("[data-mobile-menu-panel]");
  expect(
    await panel.evaluate(
      (element) => element.scrollHeight > element.clientHeight,
    ),
  ).toBe(true);
  await page.keyboard.press("PageDown");
  await expect
    .poll(() => panel.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(0);
  await page.mouse.click(5, 350);
  await expect(panel).toHaveCount(0);
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .getByRole("navigation", { name: "Mobile chapters" })
    .getByRole("link", { name: /Into the Depths/ })
    .click();
  await expect(page).toHaveURL(/#into-the-depths$/);
  await expect(panel).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "Archive" })
    .click();
  await expect(page).toHaveURL(/\/archive$/);
  await expect(panel).toHaveCount(0);
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

test("mobile menu cooperates with audio, language, settings and reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Adjust sound volume" }).click();
  await expect(page.locator("#sound-volume-panel")).toHaveAttribute(
    "data-open",
    "true",
  );
  await page.getByRole("button", { name: "Open menu" }).click();
  const panel = page.locator("[data-mobile-menu-panel]");
  await expect(page.locator("#sound-volume-panel")).toHaveAttribute(
    "data-open",
    "false",
  );
  expect(
    Number.parseFloat(
      await panel.evaluate(
        (element) => getComputedStyle(element).animationDuration,
      ),
    ),
  ).toBeLessThan(0.001);
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await page.locator('button[aria-controls="primal-language-menu"]').click();
  await page.getByRole("button", { name: "Русский", exact: true }).click();
  await page.getByRole("button", { name: "Открыть меню" }).click();
  await expect(
    page.getByRole("dialog", { name: "Навигация экспедиции" }),
  ).toContainText("Разделы");
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await page.getByRole("button", { name: "Открыть настройки" }).click();
  await expect(
    page.getByRole("dialog", { name: "Настройки экспедиции" }),
  ).toBeVisible();
});
