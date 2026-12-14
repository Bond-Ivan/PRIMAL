import { expect, test } from "./ready";

const languages = ["English", "Русский", "简体中文"] as const;

test("header keeps navigation and controls separated at each breakpoint", async ({
  page,
}) => {
  for (const width of [320, 390, 768, 1000, 1100, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    for (const language of languages) {
      await page
        .locator('button[aria-controls="primal-language-menu"]')
        .click();
      await page.getByRole("button", { name: language, exact: true }).click();
      const layout = await page.evaluate(() => {
        const header = document.querySelector("header")!;
        const logo = header.querySelector("a")!;
        const navigation = header.querySelector("nav")!;
        const controls = header.lastElementChild!;
        const logoBox = logo.getBoundingClientRect();
        const navBox = navigation.getBoundingClientRect();
        const controlsBox = controls.getBoundingClientRect();
        return {
          viewport: innerWidth,
          document: document.documentElement.scrollWidth,
          logoRight: logoBox.right,
          controlsLeft: controlsBox.left,
          controlsRight: controlsBox.right,
          navVisible:
            getComputedStyle(navigation.parentElement!).display !== "none",
          navRight: navBox.right,
          navLinks: [...navigation.querySelectorAll("a")].map((link) => ({
            whiteSpace: getComputedStyle(link).whiteSpace,
            height: link.getBoundingClientRect().height,
          })),
        };
      });
      expect(layout.document).toBeLessThanOrEqual(layout.viewport + 1);
      expect(layout.logoRight).toBeLessThan(layout.controlsLeft);
      expect(layout.controlsRight).toBeLessThanOrEqual(layout.viewport + 1);
      expect(layout.navVisible).toBe(width > 1000);
      if (layout.navVisible) {
        expect(layout.navRight).toBeLessThan(layout.controlsLeft);
        for (const link of layout.navLinks) {
          expect(link.whiteSpace).toBe("nowrap");
          expect(link.height).toBeLessThan(40);
        }
      }
    }
  }
});

test("translated editorial and scientific headings fit narrow layouts", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const route of [
    "/",
    "/archive",
    "/archive/ornitholestes",
    "/archive/tyrannosaurus-rex",
    "/about",
  ]) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    for (const language of languages) {
      await page
        .locator('button[aria-controls="primal-language-menu"]')
        .click();
      await page.getByRole("button", { name: language, exact: true }).click();
      const overflowing = await page.evaluate(() =>
        [...document.querySelectorAll("#main h1, #main h2, #main h3")]
          .filter((heading) => heading.scrollWidth > heading.clientWidth + 3)
          .map((heading) => heading.textContent?.trim().slice(0, 48)),
      );
      expect(overflowing, `${route} / ${language}`).toEqual([]);
    }
  }
});
