import { chromium } from "@playwright/test";
import { mkdir, rename } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("docs/stage-2.7");
const screenshots = path.join(root, "screenshots");
const videos = path.join(root, "videos");
const baseURL = process.env.PRIMAL_BASE_URL || "http://localhost:4182/";
await Promise.all([
  mkdir(screenshots, { recursive: true }),
  mkdir(videos, { recursive: true }),
]);

const browser = await chromium.launch({ channel: "chrome" });

async function session(viewport, recordVideo = true) {
  const context = await browser.newContext({
    viewport,
    ...(recordVideo ? { recordVideo: { dir: videos, size: viewport } } : {}),
  });
  const page = await context.newPage();
  await page.goto(baseURL);
  await page.locator('#dawn-of-titans[data-timeline-ready="true"]').waitFor();
  const distance = await page
    .locator("#dawn-of-titans")
    .evaluate((node) => node.clientHeight - innerHeight);
  await page.mouse.wheel(0, distance * 0.65);
  await page.waitForFunction(
    () =>
      Number(
        document
          .querySelector("#dawn-of-titans")
          ?.getAttribute("data-progress"),
      ) >= 65,
  );
  await page.waitForTimeout(450);
  return { page, context };
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(screenshots, name) });
}

async function opened(page, kind) {
  await page
    .locator(`[data-dialog-kind="${kind}"][data-dialog-phase="open"]`)
    .waitFor();
  await page.waitForTimeout(120);
}

async function close(page) {
  await page.keyboard.press("Escape");
  await page.locator("[data-museum-dialog]").waitFor({ state: "detached" });
}

async function finish({ page, context }, name) {
  const recorded = name ? await page.video().path() : null;
  await page.close();
  await context.close();
  if (recorded) await rename(recorded, path.join(videos, name));
}

try {
  const desktop = await session({ width: 1440, height: 900 });
  await desktop.page.getByRole("button", { name: "Field Notes" }).click();
  await opened(desktop.page, "note");
  const frame = desktop.page.locator('[data-panel="note"] figure');
  await frame.locator("img").evaluate((image) => image.decode());
  const box = await frame.boundingBox();
  await desktop.page.mouse.move(
    box.x + box.width * 0.2,
    box.y + box.height * 0.2,
  );
  await desktop.page.waitForTimeout(730);
  await shot(desktop.page, "desktop-note-hover.png");
  await desktop.page.mouse.move(
    box.x + box.width * 0.8,
    box.y + box.height * 0.8,
  );
  await desktop.page.waitForTimeout(730);
  await shot(desktop.page, "desktop-note-hover-shift.png");
  await desktop.page.mouse.move(1380, 850);
  await desktop.page.waitForTimeout(750);
  await desktop.page.getByRole("button", { name: "Next" }).click();
  await desktop.page
    .getByRole("heading", { name: "Built to be enormous" })
    .waitFor();
  await desktop.page.waitForTimeout(380);
  await shot(desktop.page, "desktop-note-next.png");
  await close(desktop.page);

  await desktop.page.getByRole("button", { name: "Compare Scale" }).click();
  await opened(desktop.page, "compare");
  await shot(desktop.page, "desktop-compare-human.png");
  await desktop.page.getByRole("button", { name: "Bus" }).click();
  await desktop.page.waitForTimeout(380);
  await shot(desktop.page, "desktop-compare-bus.png");
  await close(desktop.page);

  await desktop.page
    .getByRole("button", { name: "Expedition Journal" })
    .click();
  await opened(desktop.page, "journal");
  await shot(desktop.page, "desktop-journal.png");
  await close(desktop.page);
  await finish(desktop, "desktop-interactions.webm");

  const mobile = await session({ width: 390, height: 844 });
  await mobile.page.getByRole("button", { name: "Field Notes" }).click();
  await opened(mobile.page, "note");
  await shot(mobile.page, "mobile-note-top.png");
  await mobile.page.locator("[data-dialog-body]").evaluate((node) => {
    node.scrollTop = node.scrollHeight;
  });
  await shot(mobile.page, "mobile-note-bottom.png");
  await mobile.page.getByRole("button", { name: "Next" }).click();
  await mobile.page
    .getByRole("heading", { name: "Built to be enormous" })
    .waitFor();
  await mobile.page.waitForTimeout(350);
  await close(mobile.page);

  await mobile.page.getByRole("button", { name: "Compare Scale" }).click();
  await opened(mobile.page, "compare");
  await shot(mobile.page, "mobile-compare-human.png");
  await mobile.page.getByRole("button", { name: "Bus" }).click();
  await mobile.page.waitForTimeout(350);
  await shot(mobile.page, "mobile-compare-bus.png");
  await close(mobile.page);

  await mobile.page.getByRole("button", { name: "Expedition Journal" }).click();
  await opened(mobile.page, "journal");
  await shot(mobile.page, "mobile-journal.png");
  await close(mobile.page);
  await finish(mobile, "mobile-interactions.webm");

  const compact = await session({ width: 320, height: 568 }, false);
  await compact.page.getByRole("button", { name: "Field Notes" }).click();
  await opened(compact.page, "note");
  await shot(compact.page, "mobile-320-note.png");
  await finish(compact);
} finally {
  await browser.close();
}
