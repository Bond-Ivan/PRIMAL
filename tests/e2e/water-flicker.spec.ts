import { expect, test } from "./ready";

// Run with --project=chromium --headed on a Retina display. Stationary
// screenshots and software rendering both missed the Metal compositor bug.
test.use({ viewport: { width: 1728, height: 960 }, deviceScaleFactor: 2 });

test("water scenes do not flash back to a different layer during scrolling", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Requires Chrome screencast frames");
  await page.goto("/#river-of-armor");
  await page.waitForTimeout(600); // Let initial hash restoration settle.
  const session = await page.context().newCDPSession(page);
  const frames: string[] = [];
  session.on("Page.screencastFrame", ({ data, sessionId }) => {
    frames.push(data);
    void session.send("Page.screencastFrameAck", { sessionId });
  });
  for (const [id, from, to] of [
    ["04", 0.655, 0.705],
    ["04", 0.875, 0.94],
    ["04", 0.92, 1],
    ["05", 0.21, 0.49],
  ] as const) {
    await test.step(`Chapter ${id} from ${from} to ${to}`, async () => {
      const section = page.locator(`[data-scene="${id}"]`);
      await section.evaluate((el, p) => {
        scrollTo({
          top:
            (el as HTMLElement).offsetTop + p * (el.clientHeight - innerHeight),
          behavior: "instant",
        });
      }, from);
      await expect(section).toHaveAttribute("data-ready", "true");
      await expect(
        section.locator(
          id === "04"
            ? '[data-split-render="ready"]'
            : '[data-rig-ready="true"]',
        ),
      ).toHaveCount(1);
      await page.waitForTimeout(600);
      frames.length = 0;
      await session.send("Page.startScreencast", {
        format: "jpeg",
        quality: 90,
        maxWidth: 432,
        maxHeight: 300,
      });
      await section.evaluate(
        async (el, { from, to }) => {
          const start = (el as HTMLElement).offsetTop;
          const span = el.clientHeight - innerHeight;
          for (let i = 0; i < 240; i++) {
            await new Promise(requestAnimationFrame);
            const p =
              from + ((to - from) * (1 - Math.cos((i * Math.PI) / 60))) / 2;
            scrollTo({ top: start + span * p, behavior: "instant" });
            el.firstElementChild?.dispatchEvent(
              new PointerEvent("pointermove", {
                pointerType: "mouse",
                clientX: 860 + 800 * Math.sin(i / 15),
                clientY: 440 + 410 * Math.cos(i / 15),
              }),
            );
          }
        },
        { from, to },
      );
      await session.send("Page.stopScreencast");
      expect(frames.length).toBeGreaterThan(30);
      // A blink changes a large area for exactly one frame. Ordinary motion
      // does not immediately return those same pixels to their old values.
      const peak = await page.evaluate(async (images) => {
        const canvas = document.createElement("canvas");
        canvas.width = 108;
        canvas.height = 60;
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        let first: ImageData | undefined, middle: ImageData | undefined;
        let peak = 0;
        const image = new Image();
        for (const jpeg of images) {
          image.src = "data:image/jpeg;base64," + jpeg;
          await image.decode();
          ctx.drawImage(image, 0, 0, 108, 60);
          const last = ctx.getImageData(0, 0, 108, 60);
          if (first && middle) {
            let changed = 0;
            for (let i = 1; i < last.data.length; i += 4) {
              const a = first.data[i],
                b = middle.data[i],
                c = last.data[i];
              if (
                Math.abs(a - b) > 18 &&
                Math.abs(b - c) > 18 &&
                Math.abs(a - c) < 10
              )
                changed++;
            }
            peak = Math.max(peak, changed / (108 * 60));
          }
          first = middle;
          middle = last;
        }
        return peak;
      }, frames);
      expect(peak).toBeLessThan(0.03);
    });
  }
});
