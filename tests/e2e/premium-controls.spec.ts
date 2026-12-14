import { expect, test } from "./ready";

test("premium controls preserve audio and preferences through animated panels", async ({
  page,
}) => {
  await page.goto("/");
  const language = page.locator('button[aria-controls="primal-language-menu"]');
  const menu = page.locator("#primal-language-menu");
  const volumeButton = page.getByRole("button", {
    name: "Adjust sound volume",
  });
  await language.click();
  await expect(menu).toHaveAttribute("data-open", "true");
  await volumeButton.click();
  await expect(menu).toHaveAttribute("data-open", "false");
  await expect(page.locator("#sound-volume-panel")).toHaveAttribute(
    "data-open",
    "true",
  );
  await page.getByRole("slider", { name: "Volume" }).fill("42");
  await page.getByRole("switch", { name: "Enable sound" }).click();
  await expect(page.locator("[data-audio-status]")).toHaveAttribute(
    "data-audio-status",
    "ready",
  );
  await page.getByRole("button", { name: "Open settings" }).click();
  await expect(
    page.getByRole("dialog", { name: "Expedition settings" }),
  ).toBeVisible();
  await expect(page.locator("#sound-volume-panel")).toHaveAttribute(
    "data-open",
    "false",
  );
  await page.locator("[data-settings-motion]").click();
  await expect(page.locator("[data-settings-motion]")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page
    .getByRole("group", { name: "Image quality" })
    .getByRole("button", { name: "Light" })
    .click();
  await expect(
    page.getByRole("group", { name: "Image quality" }),
  ).toHaveAttribute("data-settings-quality", "light");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("primal-preferences")!),
    ),
  ).toMatchObject({
    volume: 0.42,
    soundEnabled: true,
    motionEnabled: false,
    quality: "light",
  });
});

test("mobile controls stay inside the viewport and localize settings", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Adjust sound volume" }).click();
  const panel = page.locator("#sound-volume-panel");
  await expect(panel).toBeVisible();
  const box = await panel.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(391);
  await page.locator('button[aria-controls="primal-language-menu"]').click();
  await page.getByRole("button", { name: "Русский", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await page.getByRole("button", { name: "Открыть настройки" }).click();
  await expect(page.getByRole("dialog")).toContainText("Настройки экспедиции");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.locator('button[aria-controls="primal-language-menu"]').click();
  await page.getByRole("button", { name: "简体中文", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");
  await page.setViewportSize({ width: 320, height: 700 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(321);
});
