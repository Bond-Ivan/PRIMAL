import { expect, test } from "./ready";

async function chooseLanguage(
  page: import("@playwright/test").Page,
  name: string,
) {
  await page.locator('button[aria-controls="primal-language-menu"]').click();
  await page.getByRole("button", { name, exact: true }).click();
}

test("language switch preserves the live scene, sound state, and preference", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await chooseLanguage(page, "Русский");
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await expect(page.locator("nav").first()).toContainText("Экспедиция");

  await page.evaluate(() => {
    (window as Window & { primalLocaleMarker?: number }).primalLocaleMarker =
      11;
    const scene = document.querySelector<HTMLElement>('[data-scene="02"]')!;
    window.scrollTo({
      top: scene.offsetTop + (scene.offsetHeight - innerHeight) * 0.4,
      behavior: "instant",
    });
  });
  const scene = page.locator('[data-scene="02"]');
  await expect
    .poll(async () => Number(await scene.getAttribute("data-progress")))
    .toBeGreaterThan(38);
  const before = await page.evaluate(() => window.scrollY);
  const soundStatus = await page
    .locator("[data-audio-status]")
    .getAttribute("data-audio-status");
  await chooseLanguage(page, "简体中文");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(
    2,
  );
  expect(
    await page.evaluate(
      () =>
        (window as Window & { primalLocaleMarker?: number }).primalLocaleMarker,
    ),
  ).toBe(11);
  await expect(scene).toHaveAttribute("data-progress", "40");
  await expect(page.locator("[data-audio-status]")).toHaveAttribute(
    "data-audio-status",
    soundStatus!,
  );
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");
  await page.locator('button[aria-controls="primal-language-menu"]').click();
  await expect(page.getByRole("button", { name: "简体中文" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("Archive search accepts localized and scientific names across a language change", async ({
  page,
}) => {
  await page.goto("/archive");
  await chooseLanguage(page, "Русский");
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  const search = page.locator('input[type="search"]');
  await search.fill("Завропод");
  await expect(page.locator("[data-species]")).toHaveCount(1);
  await expect(page.locator('[data-species="sauropod"]')).toBeVisible();
  await chooseLanguage(page, "简体中文");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");
  await expect(search).toHaveValue("Завропод");
  await expect(page.locator('[data-species="sauropod"]')).toBeVisible();
  await search.fill("Sauropoda");
  await expect(page.locator('[data-species="sauropod"]')).toBeVisible();
  await search.fill("蜥脚类恐龙");
  await expect(page.locator('[data-species="sauropod"]')).toBeVisible();
  await expect(page.locator("#archive-title")).toContainText("档案");
});

test("museum content, metadata, and mobile controls localize without overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/archive/sauropod");
  await chooseLanguage(page, "Русский");
  await expect(page).toHaveTitle("Завропод — PRIMAL");
  await page.locator("[data-species-hotspot]").first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Шея для широкого охвата");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await chooseLanguage(page, "简体中文");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");
  await page.locator("[data-species-hotspot]").first().click();
  await expect(page.getByRole("dialog")).toContainText("伸向更远的长颈");
  await page.keyboard.press("Escape");
  await page.goto("/about");
  await expect(page).toHaveTitle("关于 — PRIMAL");
  await expect(page.locator("body")).toContainText("六个世界");
  await page.goto("/not-found");
  await expect(page.locator("body")).toContainText("这条路径已消失");
  const width = await page.evaluate(() => ({
    viewport: innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(width.document).toBeLessThanOrEqual(width.viewport + 1);
});

test("forest notes, comparison, journal, and lens have localized controls", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await chooseLanguage(page, "Русский");
  await page.evaluate(() => {
    const section = document.querySelector<HTMLElement>('[data-scene="02"]')!;
    scrollTo({
      top: section.offsetTop + (section.offsetHeight - innerHeight) * 0.52,
      behavior: "instant",
    });
  });
  const scene = page.locator('[data-scene="02"]');
  await expect(scene).toHaveAttribute("data-phase-index", "2");
  await scene.getByRole("button", { name: /ПОЛЕВЫЕ ЗАМЕТКИ/ }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "Приспособлен к быстрому движению",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await scene.getByRole("button", { name: /СРАВНЕНИЕ РАЗМЕРОВ/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Diplodocus");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await scene.getByRole("button", { name: /ЖУРНАЛ ЭКСПЕДИЦИИ/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.evaluate(() => {
    const section = document.querySelector<HTMLElement>('[data-scene="02"]')!;
    scrollTo({
      top: section.offsetTop + (section.offsetHeight - innerHeight) * 0.28,
      behavior: "instant",
    });
  });
  await expect(scene).toHaveAttribute("data-phase-index", "1");
  await scene.getByRole("button", { name: /ЛИНЗА ОТКРЫТИЙ/ }).click();
  await expect(page.locator("[data-discovery-lens]")).toBeVisible();
});
