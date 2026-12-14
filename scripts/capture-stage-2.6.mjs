import { chromium } from "@playwright/test";
import { mkdir, rename } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("docs/stage-2.6");
const screenshots = path.join(root, "screenshots");
const videos = path.join(root, "videos");
const baseURL = process.env.PRIMAL_BASE_URL || "http://localhost:4182/";
await Promise.all([
  mkdir(screenshots, { recursive: true }),
  mkdir(videos, { recursive: true }),
]);

const browser = await chromium.launch({ channel: "chrome" });

async function session(viewport) {
  const context = await browser.newContext({
    viewport,
    recordVideo: { dir: videos, size: viewport },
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
  await page.waitForTimeout(650);
  return { context, page };
}

async function shot(page, name) {
  await page.screenshot({
    path: path.join(screenshots, name),
    animations: "disabled",
  });
}

async function opened(page, kind) {
  await page
    .locator(`[data-dialog-kind="${kind}"][data-dialog-phase="open"]`)
    .waitFor();
  await page.waitForTimeout(150);
}

async function close(page) {
  await page.keyboard.press("Escape");
  await page.locator("[data-museum-dialog]").waitFor({ state: "detached" });
}

async function finish({ context, page }, name) {
  const videoPath = await page.video().path();
  await page.close();
  await context.close();
  await rename(videoPath, path.join(videos, name));
}

try {
  const notes = await session({ width: 1440, height: 900 });
  await shot(notes.page, "desktop-exploration.png");
  await notes.page.getByRole("button", { name: "Explore long neck" }).click();
  await opened(notes.page, "note");
  for (const [index, name] of [
    "neck",
    "anatomy",
    "support",
    "habitat",
  ].entries()) {
    await notes.page
      .locator(
        `[data-panel="note"][data-note-id="${["s01-neck", "s01-anatomy", "s01-support", "s01-habitat"][index]}"]`,
      )
      .waitFor();
    await notes.page
      .locator('[data-panel="note"] img')
      .evaluate((image) => image.decode());
    await shot(notes.page, `desktop-note-${name}.png`);
    if (index < 3) {
      await notes.page.getByRole("button", { name: "Next" }).click();
      await notes.page.waitForTimeout(420);
    }
  }
  await close(notes.page);
  await finish(notes, "desktop-field-notes.webm");

  const comparison = await session({ width: 1440, height: 900 });
  await comparison.page.getByRole("button", { name: "Compare Scale" }).click();
  await opened(comparison.page, "compare");
  await shot(comparison.page, "desktop-compare-human.png");
  await comparison.page.getByRole("button", { name: "Bus" }).click();
  await comparison.page.waitForTimeout(400);
  await shot(comparison.page, "desktop-compare-bus.png");
  await close(comparison.page);
  await finish(comparison, "desktop-compare.webm");

  const journal = await session({ width: 1440, height: 900 });
  await journal.page
    .getByRole("button", { name: "Expedition Journal" })
    .click();
  await opened(journal.page, "journal");
  await shot(journal.page, "desktop-journal-0.png");
  await close(journal.page);
  await journal.page.getByRole("button", { name: "Field Notes" }).click();
  await opened(journal.page, "note");
  await journal.page.getByRole("button", { name: "Next" }).click();
  await journal.page.waitForTimeout(400);
  await close(journal.page);
  await journal.page
    .getByRole("button", { name: "Expedition Journal" })
    .click();
  await opened(journal.page, "journal");
  await shot(journal.page, "desktop-journal-2.png");
  await journal.page
    .getByRole("button", { name: /Four pillars of strength/ })
    .click();
  await journal.page
    .getByRole("heading", { name: "Four pillars of strength" })
    .waitFor();
  await journal.page.getByRole("button", { name: "Next" }).click();
  await journal.page
    .getByRole("heading", { name: "A world before flowers" })
    .waitFor();
  await close(journal.page);
  await journal.page
    .getByRole("button", { name: "Expedition Journal" })
    .click();
  await opened(journal.page, "journal");
  await shot(journal.page, "desktop-journal-4.png");
  await close(journal.page);
  await finish(journal, "desktop-journal.webm");

  const mobile = await session({ width: 390, height: 844 });
  await mobile.page
    .getByRole("button", { name: "Explore jurassic habitat" })
    .click();
  await opened(mobile.page, "note");
  await shot(mobile.page, "mobile-note.png");
  await close(mobile.page);
  await mobile.page.getByRole("button", { name: "Compare Scale" }).click();
  await opened(mobile.page, "compare");
  await shot(mobile.page, "mobile-compare.png");
  await close(mobile.page);
  await mobile.page.getByRole("button", { name: "Expedition Journal" }).click();
  await opened(mobile.page, "journal");
  await shot(mobile.page, "mobile-journal.png");
  await close(mobile.page);
  await finish(mobile, "mobile-interactions.webm");
} finally {
  await browser.close();
}
