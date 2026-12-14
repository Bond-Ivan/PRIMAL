import { chromium } from "@playwright/test";
import fs from "node:fs/promises";

const baseURL = process.argv[2] ?? "http://localhost:4180";
const output = process.argv[3];
const chapters = [
  "dawn-of-titans",
  "masters-of-the-sky",
  "into-the-depths",
  "the-king-of-the-cretaceous",
];
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-precise-memory-info"],
});
const results = [];
for (const device of [
  { name: "desktop", width: 1440, height: 900, isMobile: false },
  { name: "mobile", width: 390, height: 844, isMobile: true },
]) {
  const context = await browser.newContext({
    viewport: { width: device.width, height: device.height },
    deviceScaleFactor: device.isMobile ? 2 : 1,
    isMobile: device.isMobile,
    hasTouch: device.isMobile,
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Performance.enable");
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1200);
  const initial = await page.evaluate(() => {
    const resources = performance.getEntriesByType("resource");
    return {
      requests: resources.length,
      transferredBytes: resources.reduce(
        (sum, entry) => sum + entry.transferSize,
        0,
      ),
      imageRequests: resources.filter((entry) => entry.initiatorType === "img")
        .length,
      canvasCount: document.querySelectorAll("canvas").length,
    };
  });
  const scenes = [];
  for (const slug of chapters) {
    await page.evaluate((id) => {
      const section = document.getElementById(id);
      if (!section) throw new Error(`Missing scene ${id}`);
      scrollTo({
        top: section.offsetTop + (section.offsetHeight - innerHeight) * 0.42,
        behavior: "instant",
      });
    }, slug);
    await page.waitForTimeout(900);
    const frames = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const samples = [];
          let previous = 0;
          const tick = (time) => {
            if (previous) samples.push(time - previous);
            previous = time;
            if (samples.length < 90) requestAnimationFrame(tick);
            else resolve(samples);
          };
          requestAnimationFrame(tick);
        }),
    );
    await cdp.send("HeapProfiler.collectGarbage");
    const metrics = (await cdp.send("Performance.getMetrics")).metrics;
    const counters = await cdp.send("Memory.getDOMCounters");
    const resource = await page.evaluate(() => {
      const entries = performance.getEntriesByType("resource");
      return {
        requests: entries.length,
        transferredBytes: entries.reduce(
          (sum, entry) => sum + entry.transferSize,
          0,
        ),
        canvasCount: document.querySelectorAll("canvas").length,
      };
    });
    const sorted = [...frames].sort((a, b) => a - b);
    scenes.push({
      slug,
      p50FrameMs: +sorted[Math.floor(sorted.length * 0.5)].toFixed(1),
      p95FrameMs: +sorted[Math.floor(sorted.length * 0.95)].toFixed(1),
      framesOver33Ms: frames.filter((time) => time > 33).length,
      jsHeapMb: +(
        (metrics.find((item) => item.name === "JSHeapUsedSize")?.value ?? 0) /
        1048576
      ).toFixed(1),
      domNodes: counters.nodes,
      listeners: counters.jsEventListeners,
      ...resource,
    });
  }
  results.push({ device: device.name, initial, scenes });
  await context.close();
}
await browser.close();
const report = { baseURL, measuredAt: new Date().toISOString(), results };
if (output) await fs.writeFile(output, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report));
