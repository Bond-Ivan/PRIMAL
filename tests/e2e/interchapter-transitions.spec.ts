import { expect, test, type Page } from "./ready";

const pairs = [
  ["01", "02", "dawn-of-titans", "the-ancient-forest"],
  ["02", "03", "the-ancient-forest", "masters-of-the-sky"],
  ["03", "04", "masters-of-the-sky", "river-of-armor"],
  ["04", "05", "river-of-armor", "into-the-depths"],
  ["05", "06", "into-the-depths", "the-king-of-the-cretaceous"],
] as const;

async function seekSeam(page: Page, next: string) {
  const target = await page.evaluate((id) => {
    const chapter = document.querySelector<HTMLElement>(
      `[data-scene="${id}"]`,
    )!;
    return chapter.offsetTop - innerHeight / 2;
  }, next);
  await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), target);
  await page.waitForTimeout(450);
}

async function renderedSeamDifference(page: Page) {
  const screenshot = await page.screenshot();
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const y = Math.floor(innerHeight / 2);
    let total = 0;
    let samples = 0;
    for (let x = 20; x < canvas.width - 20; x += 2) {
      const upper = ((y - 1) * canvas.width + x) * 4;
      const lower = (y * canvas.width + x) * 4;
      for (let channel = 0; channel < 3; channel++) {
        total += Math.abs(pixels[upper + channel] - pixels[lower + channel]);
        samples++;
      }
    }
    return total / samples;
  }, screenshot.toString("base64"));
}

test("five atmospheres cover both sides of each real chapter seam without adding scroll", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("main > section[id]")).toHaveCount(6);
  await expect(page.locator("[data-interchapter-transition]")).toHaveCount(5);
  for (const [from, to, previousSlug, nextSlug] of pairs) {
    const bridge = page.locator(
      `[data-interchapter-transition="${from}-${to}"]`,
    );
    await expect(bridge).toHaveAttribute("data-from", previousSlug);
    await expect(bridge).toHaveAttribute("data-to", nextSlug);
    const geometry = await bridge.evaluate((node) => {
      const from = document.getElementById(node.getAttribute("data-from")!)!;
      const to = document.getElementById(node.getAttribute("data-to")!)!;
      const center = node.getBoundingClientRect();
      const atmosphere = node.firstElementChild!.getBoundingClientRect();
      return {
        height: node.getBoundingClientRect().height,
        adjacent: from.offsetTop + from.offsetHeight === to.offsetTop,
        spansBoth:
          atmosphere.top < center.top && atmosphere.bottom > center.top,
        pointerEvents: getComputedStyle(node).pointerEvents,
      };
    });
    expect(geometry).toEqual({
      height: 0,
      adjacent: true,
      spansBoth: true,
      pointerEvents: "none",
    });
  }
  for (const [, to] of pairs) {
    await seekSeam(page, to);
    expect(await renderedSeamDifference(page)).toBeLessThan(12);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(1441);
  }
  for (const [, to] of [...pairs].reverse()) {
    await seekSeam(page, to);
    expect(await renderedSeamDifference(page)).toBeLessThan(12);
  }
});

test("transitions remain seamless, passive and responsive with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "domcontentloaded" });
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
    for (const [from, to] of pairs) {
      await seekSeam(page, to);
      const bridge = page.locator(
        `[data-interchapter-transition="${from}-${to}"]`,
      );
      const area = await bridge.evaluate((node) => {
        const center = node.getBoundingClientRect();
        const atmosphere = node.firstElementChild!.getBoundingClientRect();
        const hit = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
        return {
          spansBoth:
            atmosphere.top < center.top && atmosphere.bottom > center.top,
          fullWidth: atmosphere.width === innerWidth,
          blocked: Boolean(hit?.closest("[data-interchapter-transition]")),
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      expect(area).toEqual({
        spansBoth: true,
        fullWidth: true,
        blocked: false,
        overflow: 0,
      });
      if (width === 390) {
        expect(await renderedSeamDifference(page)).toBeLessThan(18);
      }
    }
  }
});

test("mobile chapter navigation remains above an active atmospheric bridge", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await seekSeam(page, "03");
  await page.getByRole("button", { name: "Open menu" }).click();
  const chapters = page.getByRole("navigation", { name: "Mobile chapters" });
  const bridge = page.locator('[data-interchapter-transition="02-03"]');
  await expect(chapters).toBeVisible();
  expect(
    await page.evaluate(() => {
      const menu = document.querySelector("[data-mobile-menu]")!;
      const bridge = document.querySelector(
        '[data-interchapter-transition="02-03"]',
      )!;
      return (
        Number(getComputedStyle(menu).zIndex) -
        Number(getComputedStyle(bridge).zIndex)
      );
    }),
  ).toBeGreaterThan(0);
  await chapters
    .getByRole("link", { name: /The King of the Cretaceous/ })
    .click();
  await expect(page).toHaveURL(/#the-king-of-the-cretaceous$/);
  await expect(bridge).toBeAttached();
});
