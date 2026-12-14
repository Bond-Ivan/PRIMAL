import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = process.env.PRIMAL_BASE_URL ?? "http://127.0.0.1:4173/";
const output = process.env.PRIMAL_CAPTURE_DIR ?? "docs/stage-3/acceptance";
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath:
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const results = [];
for (const [label, viewport] of [
  ["desktop", { width: 1440, height: 900 }],
  ["mobile", { width: 390, height: 844 }],
]) {
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: label === "mobile" ? 2 : 1,
    reducedMotion: "no-preference",
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(base, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({
        motionEnabled: true,
        quality: "full",
        soundEnabled: false,
        volume: 0.7,
      }),
    );
  });
  await page.reload({ waitUntil: "networkidle" });
  for (const [phase, progress] of [
    [0, 0.1],
    [1, 0.3],
    [2, 0.52],
    [3, 0.74],
    [4, 0.93],
  ]) {
    await page.evaluate((p) => {
      const scene = document.querySelector('[data-scene="02"]');
      const distance = scene.offsetHeight - innerHeight;
      window.scrollTo(0, scene.offsetTop + distance * p);
    }, progress);
    await page.waitForTimeout(900);
    const image = await page
      .locator("[data-forest-panorama] img")
      .evaluate((img) => ({
        loaded: img.complete && img.naturalWidth > 0,
        src: img.currentSrc,
      }));
    const state = await page.locator('[data-scene="02"]').evaluate((node) => ({
      phase: node.dataset.phaseIndex,
      progress: node.dataset.progress,
      zoom: node.dataset.cameraZoom,
    }));
    const figures = await page
      .locator("[data-forest-figure]")
      .evaluateAll((nodes) =>
        nodes.map((node) => {
          const rect = node.getBoundingClientRect();
          return {
            kind: node.getAttribute("data-forest-figure"),
            x: Math.round(rect.x),
            y: Math.round(rect.y),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          };
        }),
      );
    const hotspots = await page
      .locator("[data-forest-hotspots] button:not([hidden])")
      .count();
    const hotspotDetails =
      phase === 2 || phase === 3
        ? await page
            .locator("[data-forest-hotspots] button")
            .evaluateAll((nodes) =>
              nodes.map((node) => ({
                id: node.getAttribute("data-hotspot"),
                hidden: node.hasAttribute("hidden"),
                transform: node.style.transform,
              })),
            )
        : [];
    await page.screenshot({ path: `${output}/${label}-phase-${phase}.png` });
    results.push({
      label,
      phase,
      state,
      image,
      figures,
      hotspots,
      hotspotDetails,
      errors: [...errors],
    });
  }
  await page.close();
}
await browser.close();
console.log(JSON.stringify(results, null, 2));
