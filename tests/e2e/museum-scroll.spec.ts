import { expect, test, type Page } from "./ready";

const chapters = [
  { id: "dawn-of-titans", progress: 0.65 },
  { id: "the-ancient-forest", progress: 0.52 },
  { id: "masters-of-the-sky", progress: 0.55 },
  { id: "river-of-armor", progress: 0.75 },
  { id: "into-the-depths", progress: 0.9 },
] as const;

async function enter(page: Page, id: string, progress: number) {
  await page.setViewportSize({ width: 390, height: 568 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(400); // Post-navigation scroll restoration must finish.
  const scene = page.locator(`#${id}`);
  await scene.evaluate((node, value) => {
    const chapter = node as HTMLElement;
    scrollTo({
      top: chapter.offsetTop + (chapter.offsetHeight - innerHeight) * value,
      behavior: "instant",
    });
  }, progress);
  await expect(
    scene.getByRole("button", { name: /Field Notes/i }).first(),
  ).toBeVisible();
  return scene;
}

for (const chapter of chapters) {
  test(`${chapter.id} museum panels scroll by wheel while the expedition stays fixed`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const scene = await enter(page, chapter.id, chapter.progress);
    for (const name of ["Field Notes", "Compare Scale", "Expedition Journal"]) {
      await scene
        .getByRole("button", { name: new RegExp(name, "i") })
        .first()
        .click();
      await expect(page.locator("[data-dialog-phase]")).toHaveAttribute(
        "data-dialog-phase",
        "open",
      );
      const body = page.locator("[data-dialog-body]");
      const background = await page.evaluate(() => scrollY);
      const max = await body.evaluate(
        (node) => node.scrollHeight - node.clientHeight,
      );
      expect(max).toBeGreaterThan(40);
      const box = await body.boundingBox();
      expect(box).not.toBeNull();
      await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
      await page.mouse.wheel(0, 48); // Small wheel deltas also model trackpad input.
      await expect
        .poll(() => body.evaluate((node) => node.scrollTop))
        .toBeGreaterThan(0);
      await page.mouse.wheel(0, 3000);
      await expect
        .poll(() =>
          body.evaluate((node) =>
            Math.abs(node.scrollTop - (node.scrollHeight - node.clientHeight)),
          ),
        )
        .toBeLessThan(2);
      const lastBottom = await body.evaluate(
        (node) => node.lastElementChild!.getBoundingClientRect().bottom,
      );
      const footerTop = await page
        .locator("[data-dialog-footer]")
        .evaluate((node) => node.getBoundingClientRect().top);
      expect(lastBottom).toBeLessThan(footerTop + 2);
      expect(await page.evaluate(() => scrollY)).toBe(background);
      await page.getByRole("button", { name: "Close" }).click();
      await expect(page.locator("[data-museum-dialog]")).toHaveCount(0);
      await expect
        .poll(async () =>
          Math.abs((await page.evaluate(() => scrollY)) - background),
        )
        .toBeLessThan(6);
    }
    const before = await page.evaluate(() => scrollY);
    await page.mouse.move(180, 280);
    await page.mouse.wheel(0, 350);
    await expect
      .poll(() => page.evaluate(() => scrollY))
      .toBeGreaterThan(before + 10);
  });
}

test.describe("native mobile touch", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("a touch drag scrolls a Field Note without moving the chapter", async ({
    browserName,
    context,
    page,
  }) => {
    test.skip(
      browserName !== "chromium",
      "Native touch-drag protocol is Chromium-only in Playwright",
    );
    await page.setViewportSize({ width: 390, height: 568 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(400);
    await page.locator("#into-the-depths").evaluate((node) => {
      const chapter = node as HTMLElement;
      scrollTo({
        top: chapter.offsetTop + (chapter.offsetHeight - innerHeight) * 0.9,
        behavior: "instant",
      });
    });
    await page.getByRole("button", { name: "Field Notes" }).click();
    await expect(page.locator("[data-dialog-phase]")).toHaveAttribute(
      "data-dialog-phase",
      "open",
    );
    const body = page.locator("[data-dialog-body]");
    const box = await body.boundingBox();
    expect(box).not.toBeNull();
    const x = Math.round(box!.x + box!.width / 2);
    const y = Math.round(box!.y + box!.height * 0.72);
    const background = await page.evaluate(() => scrollY);
    const client = await context.newCDPSession(page);
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (let step = 1; step <= 5; step++) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: y - step * 45 }],
      });
      await page.waitForTimeout(50);
    }
    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect
      .poll(() => body.evaluate((node) => node.scrollTop))
      .toBeGreaterThan(150);
    expect(await page.evaluate(() => scrollY)).toBe(background);
  });
});
