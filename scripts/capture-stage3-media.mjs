import { chromium } from "@playwright/test";
import { mkdirSync, renameSync } from "node:fs";

const output = process.env.PRIMAL_CAPTURE_DIR ?? "docs/stage-3/acceptance";
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath:
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const base = process.env.PRIMAL_BASE_URL ?? "http://127.0.0.1:4173/";
const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };
async function newPage(viewport, record = false) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: viewport.width < 700 ? 2 : 1,
    recordVideo: record ? { dir: output, size: viewport } : undefined,
  });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  return { context, page };
}
async function at(page, p) {
  await page.evaluate((progress) => {
    const scene = document.querySelector('[data-scene="02"]');
    window.scrollTo(
      0,
      scene.offsetTop + (scene.offsetHeight - innerHeight) * progress,
    );
  }, p);
  await page.waitForFunction(
    () =>
      document.querySelector('[data-scene="02"] [data-phase-ready]')?.dataset
        .phaseReady === "true",
  );
  await page.waitForTimeout(280);
}
async function saveVideo(name, viewport, action) {
  const { context, page } = await newPage(viewport, true);
  await action(page);
  const video = page.video();
  await context.close();
  renameSync(await video.path(), `${output}/${name}.webm`);
}

{
  const { context, page } = await newPage(desktop);
  await at(page, 0.52);
  await page.getByRole("button", { name: /FIELD NOTES/ }).click();
  for (let i = 1; i <= 5; i++) {
    await page.waitForTimeout(550);
    await page.screenshot({ path: `${output}/desktop-note-${i}.png` });
    if (i < 5)
      await page
        .getByRole("dialog", { name: "Field Note" })
        .getByRole("button", { name: /Next/ })
        .click();
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /COMPARE SCALE/ }).click();
  await page.waitForTimeout(550);
  await page.screenshot({ path: `${output}/desktop-compare-human.png` });
  await page
    .getByRole("dialog", { name: "Compare Scale" })
    .getByRole("button", { name: "Diplodocus" })
    .click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${output}/desktop-compare-diplodocus.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /EXPEDITION JOURNAL/ }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${output}/desktop-journal.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  await at(page, 0.74);
  await page.getByRole("button", { name: /DISCOVERY LENS/ }).click();
  await page.mouse.move(790, 565);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${output}/desktop-lens.png` });
  await context.close();
}
{
  const { context, page } = await newPage(mobile);
  await at(page, 0.52);
  await page.getByRole("button", { name: /FIELD NOTES/ }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${output}/mobile-note.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /COMPARE SCALE/ }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${output}/mobile-compare.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  await at(page, 0.74);
  await page.getByRole("button", { name: /DISCOVERY LENS/ }).click();
  await page.mouse.move(210, 490);
  await page.screenshot({ path: `${output}/mobile-lens.png` });
  await context.close();
}
await saveVideo("desktop-passage", desktop, async (page) => {
  for (let p = 0; p <= 1.001; p += 0.025) await at(page, p);
});
await saveVideo("mobile-passage", mobile, async (page) => {
  for (let p = 0; p <= 1.001; p += 0.025) await at(page, p);
});
await saveVideo("ambient-at-rest", desktop, async (page) => {
  await at(page, 0.74);
  await page.waitForTimeout(8000);
});
await saveVideo("mouse-parallax", desktop, async (page) => {
  await at(page, 0.52);
  for (const [x, y] of [
    [250, 250],
    [1180, 230],
    [1200, 730],
    [220, 720],
    [720, 450],
  ]) {
    await page.mouse.move(x, y, { steps: 18 });
    await page.waitForTimeout(400);
  }
});
await saveVideo("discovery-lens", desktop, async (page) => {
  await at(page, 0.74);
  await page.getByRole("button", { name: /DISCOVERY LENS/ }).click();
  for (const [x, y] of [
    [500, 560],
    [700, 590],
    [950, 630],
  ]) {
    await page.mouse.move(x, y, { steps: 20 });
    await page.waitForTimeout(500);
  }
  await page.getByRole("button", { name: /CLOSE LENS/ }).click();
});
await saveVideo("field-notes", desktop, async (page) => {
  await at(page, 0.52);
  await page.getByRole("button", { name: /FIELD NOTES/ }).click();
  await page.waitForTimeout(600);
  for (let i = 0; i < 4; i++) {
    await page
      .getByRole("dialog", { name: "Field Note" })
      .getByRole("button", { name: /Next/ })
      .click();
    await page.waitForTimeout(600);
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
});
await saveVideo("compare-scale", desktop, async (page) => {
  await at(page, 0.52);
  await page.getByRole("button", { name: /COMPARE SCALE/ }).click();
  await page.waitForTimeout(800);
  await page
    .getByRole("dialog", { name: "Compare Scale" })
    .getByRole("button", { name: "Diplodocus" })
    .click();
  await page.waitForTimeout(900);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
});
await saveVideo("expedition-journal", desktop, async (page) => {
  await at(page, 0.52);
  await page.getByRole("button", { name: /EXPEDITION JOURNAL/ }).click();
  await page.waitForTimeout(1100);
  await page
    .getByRole("dialog", { name: "Expedition Journal" })
    .getByRole("button", { name: /Built for speed/ })
    .click();
  await page.waitForTimeout(650);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
});
await saveVideo("reverse-passage", desktop, async (page) => {
  for (let p = 0.98; p >= 0; p -= 0.025) await at(page, p);
});
await saveVideo("dawn-to-forest", desktop, async (page) => {
  const positions = await page.evaluate(() => {
    const dawn = document.querySelector('[data-scene="01"]'),
      forest = document.querySelector('[data-scene="02"]');
    return {
      start: dawn.offsetTop + dawn.offsetHeight - innerHeight * 1.5,
      end: forest.offsetTop + innerHeight * 0.55,
    };
  });
  for (let t = 0; t <= 1; t += 0.03) {
    await page.evaluate(
      (y) => window.scrollTo(0, y),
      positions.start + (positions.end - positions.start) * t,
    );
    await page.waitForTimeout(130);
  }
});
await browser.close();
console.log("Saved Stage 3 screenshots and 10 videos to", output);
