import { expect, test } from "./ready";

async function seek(page: import("@playwright/test").Page, progress: number) {
  await page.evaluate((value) => {
    const scene = document.querySelector<HTMLElement>('[data-scene="03"]')!;
    window.scrollTo({
      top: scene.offsetTop + (scene.offsetHeight - innerHeight) * value,
      behavior: "instant",
    });
  }, progress);
  await expect
    .poll(() =>
      page
        .locator('[data-scene="03"]')
        .evaluate(
          (node) => Number((node as HTMLElement).dataset.progress) / 100,
        ),
    )
    .toBeGreaterThan(progress - 0.015);
}

test("museum notes, scale and shared journal work with the live rig", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#masters-of-the-sky", { waitUntil: "domcontentloaded" });
  const scene = page.locator('[data-scene="03"]');
  await expect(scene).toHaveAttribute("data-ready", "true");
  await expect(scene.locator("[data-ptero-rig]")).toHaveAttribute(
    "data-rig-ready",
    "true",
  );
  await page.waitForTimeout(550);
  await seek(page, 0.55);
  const markers = scene.locator("[data-sky-hotspot]");
  await expect(markers).toHaveCount(4);
  const marker = scene.locator('[data-sky-hotspot="s03-wing-anatomy"]');
  await expect(marker).toBeVisible();
  const registered = await marker.evaluate((button) => {
    const anchor = document.querySelector<HTMLElement>(
      '[data-sky-anchor="s03-wing-anatomy"]',
    )!;
    const a = anchor.getBoundingClientRect(),
      b = button.getBoundingClientRect();
    const distance = Math.hypot(
      a.left - (b.left + b.width / 2),
      a.top - (b.top + b.height / 2),
    );
    return Math.abs(
      distance -
        Number.parseFloat(
          (button as HTMLElement).style.getPropertyValue("--sky-leader-length"),
        ),
    );
  });
  expect(registered).toBeLessThan(2);
  const wingPositions: number[] = [];
  for (const pose of ["UP", "GLIDE", "DOWN", "AUTO"]) {
    await page.evaluate((next) => {
      const lab = (
        window as Window & {
          __PRIMAL_RIG_LAB__?: {
            configure: (settings: { pose: string }) => void;
          };
        }
      ).__PRIMAL_RIG_LAB__;
      lab?.configure({ pose: next });
    }, pose);
    await page.waitForTimeout(120);
    const position = await marker.evaluate((button) => {
      const anchor = document.querySelector<HTMLElement>(
        '[data-sky-anchor="s03-wing-anatomy"]',
      )!;
      const a = anchor.getBoundingClientRect(),
        b = button.getBoundingClientRect();
      return {
        y: a.top,
        error: Math.abs(
          Math.hypot(
            a.left - (b.left + b.width / 2),
            a.top - (b.top + b.height / 2),
          ) -
            Number.parseFloat(
              (button as HTMLElement).style.getPropertyValue(
                "--sky-leader-length",
              ),
            ),
        ),
      };
    });
    expect(position.error).toBeLessThan(2);
    wingPositions.push(position.y);
  }
  expect(Math.abs(wingPositions[0] - wingPositions[2])).toBeGreaterThan(5);
  // The membrane keeps moving; click its current screen position like a visitor.
  const box = await marker.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
  const note = page.getByRole("dialog", { name: "Field Note" });
  await expect(
    note.getByRole("heading", { name: "A wing held by one finger" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(note).toHaveCount(0);
  await expect(marker).toBeVisible();
  await scene.getByRole("button", { name: "Compare Scale" }).click();
  const compare = page.getByRole("dialog", { name: "Compare Scale" });
  await expect(compare.locator("[data-scale-chart]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(compare).toHaveCount(0);
  await scene.getByRole("button", { name: "Expedition Journal" }).click();
  const journal = page.getByRole("dialog", { name: "Expedition Journal" });
  await expect(
    journal.getByRole("progressbar", { name: "Chapter discoveries" }),
  ).toHaveAttribute("aria-valuenow", "2");
  await page.keyboard.press("Escape");
  await expect(journal).toHaveCount(0);
  await page.reload();
  await page.waitForTimeout(550);
  await seek(page, 0.55);
  await scene.getByRole("button", { name: "Expedition Journal" }).click();
  await expect(
    page
      .getByRole("dialog", { name: "Expedition Journal" })
      .getByRole("progressbar", { name: "Chapter discoveries" }),
  ).toHaveAttribute("aria-valuenow", "2");
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("dialog", { name: "Expedition Journal" }),
  ).toHaveCount(0);
  await seek(page, 0.94);
  await expect(scene.locator("[data-sky-hotspot]:not([hidden])")).toHaveCount(
    0,
  );
});

test("close-range discovery controls survive phase five and reverse scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#masters-of-the-sky", { waitUntil: "domcontentloaded" });
  const scene = page.locator('[data-scene="03"]');
  await expect(scene).toHaveAttribute("data-ready", "true");
  await expect(scene.locator("[data-ptero-rig]")).toHaveAttribute(
    "data-rig-ready",
    "true",
  );
  await page.waitForTimeout(550);
  for (const progress of [0.55, 0.73, 0.85, 0.87]) {
    await seek(page, progress);
    await expect(scene.locator("[data-sky-museum-actions]")).toBeVisible();
    await expect
      .poll(() => scene.locator("[data-sky-hotspot]:visible").count())
      .toBeGreaterThan(0);
  }
  await scene.getByRole("button", { name: "Field Notes" }).click();
  await expect(page.getByRole("dialog", { name: "Field Note" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Field Note" })).toHaveCount(0);
  await page.waitForTimeout(200);
  await seek(page, 0.94);
  await expect(scene.locator("[data-sky-hotspot]:not([hidden])")).toHaveCount(
    0,
  );
  await expect(scene.locator("[data-sky-museum-actions]")).toBeHidden();
  await seek(page, 0.85);
  await expect(scene.locator("[data-sky-museum-actions]")).toBeVisible();
  await expect
    .poll(() => scene.locator("[data-sky-hotspot]:visible").count())
    .toBeGreaterThan(0);
});

test("mobile, Motion off and Light quality retain five accessible discoveries", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() =>
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({ motionEnabled: false, quality: "light" }),
    ),
  );
  await page.goto("/#masters-of-the-sky", { waitUntil: "domcontentloaded" });
  const scene = page.locator('[data-scene="03"]');
  await expect(scene).toHaveAttribute("data-ready", "true");
  await page.waitForTimeout(550);
  await seek(page, 0.55);
  await seek(page, 0.85);
  const beak = scene.locator('[data-sky-hotspot="s03-diet"]');
  const wing = scene.locator('[data-sky-hotspot="s03-wing-anatomy"]');
  await expect(beak).toHaveAttribute("data-sky-offset", "true");
  const markerGap = await beak.evaluate((node) => {
    const a = node.getBoundingClientRect();
    const b = document
      .querySelector<HTMLElement>('[data-sky-hotspot="s03-wing-anatomy"]')!
      .getBoundingClientRect();
    return Math.hypot(a.left - b.left, a.top - b.top);
  });
  await expect(wing).toBeVisible();
  expect(markerGap).toBeGreaterThan(48);
  await seek(page, 0.55);
  await expect(
    scene.locator("[data-sky-museum-actions] details button"),
  ).toHaveCount(5);
  await scene.locator("[data-sky-museum-actions] details summary").click();
  await scene
    .locator("[data-sky-museum-actions] details button")
    .first()
    .click();
  await expect(page.getByRole("dialog", { name: "Field Note" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Field Note" })).toHaveCount(0);
  for (const label of [
    "Wing membrane",
    "Flight muscles",
    "Beak and diet",
    "Wingspan and scale",
  ]) {
    await scene
      .locator("[data-sky-museum-actions] details")
      .getByRole("button", { name: label })
      .click();
    await expect(
      page.getByRole("dialog", { name: "Field Note" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Field Note" })).toHaveCount(
      0,
    );
  }
  await scene.getByRole("button", { name: "Expedition Journal" }).click();
  await expect(
    page
      .getByRole("dialog", { name: "Expedition Journal" })
      .getByRole("progressbar", { name: "Chapter discoveries" }),
  ).toHaveAttribute("aria-valuenow", "5");
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    )
    .toBe(true);
});

test("Explore the Sky action labels stay inside their buttons", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({ motionEnabled: false, quality: "light" }),
    ),
  );

  for (const width of [1440, 882, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#masters-of-the-sky", {
      waitUntil: "domcontentloaded",
    });
    const scene = page.locator('[data-scene="03"]');
    await expect(scene).toHaveAttribute("data-ready", "true");
    await page.waitForTimeout(550);
    await seek(page, 0.55);
    const actions = scene.locator("[data-sky-museum-actions]");
    await expect(actions).toBeVisible();

    const overflow = await actions.evaluate((panel) => {
      const bounds = panel.getBoundingClientRect();
      const buttons = Array.from(
        panel.querySelectorAll<HTMLButtonElement>("button[aria-label]"),
      );
      const issues: string[] = [];
      if (bounds.right > innerWidth + 1) issues.push("panel exceeds viewport");
      for (const [index, button] of buttons.entries()) {
        const box = button.getBoundingClientRect();
        if (box.left < bounds.left - 1 || box.right > bounds.right + 1)
          issues.push(`button ${index} exceeds panel`);
        if (
          index > 0 &&
          box.left < buttons[index - 1].getBoundingClientRect().right - 1
        )
          issues.push(`button ${index} overlaps previous button`);
        for (const label of button.querySelectorAll("strong, small")) {
          if (getComputedStyle(label).display === "none") continue;
          const range = document.createRange();
          range.selectNodeContents(label);
          for (const textBox of range.getClientRects()) {
            if (textBox.left < box.left - 1 || textBox.right > box.right + 1)
              issues.push(`${label.textContent} exceeds button ${index}`);
          }
        }
      }
      return issues;
    });
    expect(overflow, `viewport ${width}px`).toEqual([]);
  }
});
