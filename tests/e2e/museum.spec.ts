import { expect, test } from "./ready";
import { clickProjectedMarker } from "./click-projected-marker";

async function enterExhibition(page: import("@playwright/test").Page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const scene = page.locator("#dawn-of-titans");
  await expect(scene).toHaveAttribute("data-timeline-ready", "true");
  await page.waitForTimeout(550);
  await scene.evaluate((node) => {
    window.scrollTo({
      top:
        (node as HTMLElement).offsetTop +
        (node.clientHeight - innerHeight) * 0.65,
      behavior: "instant",
    });
  });
  await expect
    .poll(async () => Number(await scene.getAttribute("data-progress")))
    .toBeGreaterThan(60);
  return scene;
}

test("museum panel exits before removal and survives a quick reopen", async ({
  page,
}) => {
  const scene = await enterExhibition(page);
  const trigger = page.getByRole("button", { name: "Explore long neck" });
  await expect(trigger).toBeVisible();
  await expect
    .poll(async () => Number(await scene.getAttribute("data-progress")))
    .toBe(65);
  await expect(scene).toHaveAttribute("data-camera-zoom", "1.415");
  const before = await page.evaluate(() => scrollY);
  const zoom = await scene.getAttribute("data-camera-zoom");
  await clickProjectedMarker(page, trigger);
  const note = page.getByRole("dialog", { name: "Field Note" });
  await expect(
    note.getByRole("heading", { name: "A neck built for reach" }),
  ).toBeVisible();
  await note.getByRole("button", { name: "Next" }).click();
  await expect(
    note.getByRole("heading", { name: "Built to be enormous" }),
  ).toBeVisible();
  await expect(
    note.getByRole("heading", { name: "A neck built for reach" }),
  ).toHaveCount(0);
  await note.getByRole("button", { name: "Close" }).focus();
  await page.keyboard.press("Shift+Tab");
  await expect(
    note.getByRole("button", { name: "Back to scene" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(note.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-dialog-phase]")).toHaveAttribute(
    "data-dialog-phase",
    "closing",
  );
  await page
    .getByRole("button", { name: "Field Notes" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(note).toBeVisible();
  await expect(page.locator("[data-dialog-phase]")).toHaveAttribute(
    "data-dialog-phase",
    "open",
  );
  await page.keyboard.press("Escape");
  await expect(note).toHaveCount(0);
  await expect(trigger).toBeFocused();
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(
    8,
  );
  expect(await scene.getAttribute("data-camera-zoom")).toBe(zoom);
});

test("comparison keeps a single metric scale while switching quickly", async ({
  page,
}) => {
  await enterExhibition(page);
  await page.getByRole("button", { name: "Compare Scale" }).click();
  const compare = page.getByRole("dialog", { name: "Compare Scale" });
  await expect(compare).toBeVisible();
  const images = compare.locator("svg[data-scale-chart] image");
  await expect(images).toHaveCount(3);
  expect(Number(await images.nth(0).getAttribute("width"))).toBe(26);
  expect(Number(await images.nth(1).getAttribute("height"))).toBe(1.75);
  expect(Number(await images.nth(2).getAttribute("width"))).toBe(12);
  const positions = await images.evaluateAll((nodes) =>
    nodes.map((node) => ({
      left: Number(node.getAttribute("x")),
      right:
        Number(node.getAttribute("x")) + Number(node.getAttribute("width")),
      bottom:
        Number(node.getAttribute("y")) + Number(node.getAttribute("height")),
    })),
  );
  expect(positions.map((position) => position.bottom)).toEqual([6, 6, 6]);
  expect(positions[1].left).toBeGreaterThan(positions[0].right);
  expect(positions[2].left).toBeGreaterThan(positions[0].right);
  expect(positions[2].right).toBeLessThan(40);
  await expect(compare.locator("svg[data-scale-chart]")).toHaveAttribute(
    "aria-label",
    /0 to 40 metre scale on one ground line/,
  );
  const before = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 900);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(before);
  for (const mode of ["Bus", "Human", "Bus"])
    await compare.getByRole("button", { name: mode }).click();
  await expect(compare.getByText("12 m · bus length")).toBeVisible();
  await expect(compare.getByText(/approximately 2.2 times/)).toBeVisible();
  await expect(compare.getByRole("button", { name: "Bus" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.keyboard.press("Escape");
  await expect(compare).toHaveCount(0);
  await page.mouse.wheel(0, 900);
  await expect
    .poll(() => page.evaluate(() => scrollY))
    .toBeGreaterThan(before + 100);
});
