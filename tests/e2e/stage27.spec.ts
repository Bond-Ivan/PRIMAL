import { expect, test, type Page } from "./ready";
import { clickProjectedMarker } from "./click-projected-marker";

async function enterExhibition(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const scene = page.locator("#dawn-of-titans");
  await expect(scene).toHaveAttribute("data-timeline-ready", "true");
  await page.evaluate(() => {
    const section = document.querySelector<HTMLElement>("#dawn-of-titans")!;
    window.scrollTo({
      top: section.offsetTop + (section.offsetHeight - innerHeight) * 0.68,
      behavior: "instant",
    });
  });
  await expect
    .poll(async () => Number(await scene.getAttribute("data-progress")))
    .toBeGreaterThan(60);
  await expect
    .poll(async () => Number(await scene.getAttribute("data-progress")))
    .toBeLessThan(80);
}

test("all panels keep their header and footer visible on narrow screens", async ({
  page,
}) => {
  test.setTimeout(90_000);
  for (const width of [320, 390, 402, 440]) {
    const height = width === 320 ? 568 : 844;
    await enterExhibition(page, width, height);
    for (const [action, title] of [
      ["Field Notes", "Field Note"],
      ["Compare Scale", "Compare Scale"],
      ["Expedition Journal", "Expedition Journal"],
    ]) {
      await page.getByRole("button", { name: action }).click();
      const dialog = page.getByRole("dialog", { name: title });
      await expect(dialog).toBeVisible();
      await expect(page.locator('[data-dialog-phase="open"]')).toBeVisible();
      const box = await dialog.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.y).toBeGreaterThanOrEqual(8);
      expect(box!.y + box!.height).toBeLessThanOrEqual(height - 8);
      expect(box!.height).toBeGreaterThan(height * 0.85);
      const close = dialog.getByRole("button", { name: "Close" });
      const back = dialog.getByRole("button", { name: "Back to scene" });
      await expect(close).toBeVisible();
      await expect(back).toBeVisible();
      if (title === "Field Note") {
        await expect(
          dialog.getByRole("button", { name: "Next" }),
        ).toBeVisible();
        await expect(
          dialog.getByRole("button", { name: "Previous" }),
        ).toBeVisible();
      }
      const body = dialog.locator("[data-dialog-body]");
      const footerBefore = await back.boundingBox();
      await body.evaluate((node) => {
        node.scrollTop = node.scrollHeight;
      });
      await expect(back).toBeVisible();
      const footerAfter = await back.boundingBox();
      expect(Math.abs(footerAfter!.y - footerBefore!.y)).toBeLessThan(1);
      if (width === 320 && title !== "Compare Scale")
        expect(
          await body.evaluate((node) => node.scrollHeight > node.clientHeight),
        ).toBe(true);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
    }
  }
});

test("Field Note illustration follows the pointer and returns without exposing edges", async ({
  page,
}) => {
  await enterExhibition(page, 1440, 900);
  await clickProjectedMarker(
    page,
    page.getByRole("button", { name: "Explore long neck" }),
  );
  await expect(page.locator('[data-dialog-phase="open"]')).toBeVisible();
  const frame = page.locator('[data-panel="note"] figure');
  const image = frame.locator("img");
  const bounds = await frame.boundingBox();
  expect(bounds).not.toBeNull();
  const sample = () =>
    image.evaluate((node) => {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(node).transform);
      const frame = node.closest("figure")!.getBoundingClientRect();
      const image = node.getBoundingClientRect();
      return {
        scale: matrix.a,
        x: matrix.m41,
        y: matrix.m42,
        covered:
          image.left <= frame.left &&
          image.right >= frame.right &&
          image.top <= frame.top &&
          image.bottom >= frame.bottom,
      };
    });
  await page.mouse.move(
    bounds!.x + bounds!.width * 0.2,
    bounds!.y + bounds!.height * 0.2,
  );
  await page.waitForTimeout(750);
  const left = await sample();
  expect(left.scale).toBeGreaterThan(1.07);
  expect(left.scale).toBeLessThan(1.151);
  expect(left.covered).toBe(true);
  await page.mouse.move(
    bounds!.x + bounds!.width * 0.8,
    bounds!.y + bounds!.height * 0.8,
  );
  await page.waitForTimeout(750);
  const right = await sample();
  expect(right.x).toBeLessThan(left.x - 8);
  expect(right.y).toBeLessThan(left.y - 6);
  expect(right.covered).toBe(true);
  await page.mouse.move(1380, 850);
  await page.waitForTimeout(850);
  const reset = await sample();
  expect(Math.abs(reset.scale - 1)).toBeLessThan(0.01);
  expect(Math.abs(reset.x)).toBeLessThan(1);
  expect(Math.abs(reset.y)).toBeLessThan(1);
});

test("dialog actions stay in view as the viewport height changes", async ({
  page,
}) => {
  await enterExhibition(page, 390, 844);
  await page.getByRole("button", { name: "Field Notes" }).click();
  const dialog = page.getByRole("dialog", { name: "Field Note" });
  await expect(page.locator('[data-dialog-phase="open"]')).toBeVisible();
  for (const height of [640, 844]) {
    await page.setViewportSize({ width: 390, height });
    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(8);
    expect(box!.y + box!.height).toBeLessThanOrEqual(height - 8);
    await expect(
      dialog.getByRole("button", { name: "Close" }),
    ).toBeInViewport();
    await expect(dialog.getByRole("button", { name: "Next" })).toBeInViewport();
    await expect(
      dialog.getByRole("button", { name: "Back to scene" }),
    ).toBeInViewport();
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await enterExhibition(page, 1440, 600);
  for (const [action, title] of [
    ["Field Notes", "Field Note"],
    ["Compare Scale", "Compare Scale"],
    ["Expedition Journal", "Expedition Journal"],
  ]) {
    await page.getByRole("button", { name: action }).click();
    const desktopDialog = page.getByRole("dialog", { name: title });
    await expect(page.locator('[data-dialog-phase="open"]')).toBeVisible();
    await expect(
      desktopDialog.getByRole("button", { name: "Back to scene" }),
    ).toBeInViewport();
    await page.keyboard.press("Escape");
    await expect(desktopDialog).toHaveCount(0);
  }
});
