import { expect, test, type Page } from "./ready";

async function enterRig(page: Page) {
  await page.goto("/#masters-of-the-sky", { waitUntil: "domcontentloaded" });
  const scene = page.locator('[data-scene="03"]');
  const rig = scene.locator("[data-ptero-rig]");
  await expect(scene).toHaveAttribute("data-ready", "true");
  await expect(rig).toHaveAttribute("data-rig-ready", "true");
  await expect(scene).toHaveAttribute("data-sky-running", "true");
  return { scene, rig };
}

test("the registered body and two textured mesh wings fit every target viewport", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  const { rig } = await enterRig(page);
  await page.waitForTimeout(500);
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 },
    { width: 2560, height: 1440 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 402, height: 874 },
    { width: 440, height: 956 },
  ]) {
    await page.setViewportSize(viewport);
    await page.evaluate(() => {
      const scene = document.querySelector<HTMLElement>('[data-scene="03"]')!;
      window.scrollTo({ top: scene.offsetTop, behavior: "instant" });
    });
    await expect
      .poll(() =>
        page
          .locator('[data-scene="03"]')
          .evaluate((node) => Number((node as HTMLElement).dataset.progress)),
      )
      .toBeLessThan(1);
    await expect
      .poll(() => rig.evaluate((node) => Number(node.dataset.flightZ)))
      .toBe(35);
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      )
      .toBe(true);
    const state = await rig.evaluate((node) => {
      const rect = node
        .querySelector<HTMLElement>("[data-ptero-depth]")!
        .getBoundingClientRect();
      const body = node.querySelector<HTMLImageElement>("[data-ptero-body]")!;
      const canvas =
        node.querySelector<HTMLCanvasElement>("[data-ptero-mesh]")!;
      return {
        left: rect.left,
        right: rect.right,
        layoutWidth: node.clientWidth,
        world: Boolean(node.closest<HTMLElement>("[data-ptero-world]")),
        sharedTransforms: ["camera", "pointer", "idle"].every((part) =>
          Boolean(node.closest(`[data-ptero-${part}]`)),
        ),
        depthScale: Number(node.dataset.flightScale),
        worldZ: Number(
          getComputedStyle(node.closest<HTMLElement>("[data-ptero-world]")!)
            .zIndex,
        ),
        mountainZ: Number(
          getComputedStyle(
            document.querySelector<HTMLElement>(
              '[data-sky-layer="mountains"]',
            )!,
          ).zIndex,
        ),
        cliffZ: Number(
          getComputedStyle(
            document.querySelector<HTMLElement>('[data-sky-layer="cliffs"]')!,
          ).zIndex,
        ),
        bodyTop: Number.parseFloat(getComputedStyle(body).top),
        expectedTop:
          (Number.parseFloat(getComputedStyle(node).height) * 520) / 1764,
        canvasWidth: canvas.width,
        leftArea: Number(canvas.dataset.leftTriangleArea),
        rightArea: Number(canvas.dataset.rightTriangleArea),
        scrollWidth: document.documentElement.scrollWidth,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        images: [...node.querySelectorAll("img")].every(
          (image) => image.complete && image.naturalWidth > 0,
        ),
        masterDisplay: getComputedStyle(
          node.querySelector<HTMLElement>("img[class*='pterosaurMaster']")!,
        ).display,
        fallbackDisplays: [
          ...node.querySelectorAll<HTMLElement>(
            "img[class*='pterosaurFallback']",
          ),
        ].map((image) => getComputedStyle(image).display),
      };
    });
    expect(state.left).toBeGreaterThanOrEqual(-1);
    expect(state.right).toBeLessThanOrEqual(viewport.width + 1);
    const expectedWidth =
      viewport.width <= 700
        ? viewport.width * 0.94
        : viewport.width <= 1100
          ? viewport.width * 0.75
          : Math.min(viewport.width * 0.6, 980);
    expect(state.layoutWidth).toBeCloseTo(expectedWidth, 0);
    expect(state.world).toBe(true);
    expect(state.sharedTransforms).toBe(true);
    expect(state.depthScale).toBeGreaterThan(0);
    expect(state.mountainZ).toBeLessThan(state.worldZ);
    expect(state.worldZ).toBeGreaterThan(state.cliffZ);
    expect(state.bodyTop).toBeCloseTo(state.expectedTop, 1);
    expect(state.canvasWidth).toBeGreaterThan(0);
    expect(state.leftArea).toBeGreaterThan(0);
    expect(state.rightArea).toBeGreaterThan(0);
    expect(state.overflow, JSON.stringify({ viewport, state })).toBe(false);
    expect(state.images).toBe(true);
    expect(state.masterDisplay).toBe("none");
    expect(state.fallbackDisplays).toEqual(["none", "none"]);
  }
  expect(errors).toEqual([]);
});

test("a stationary scene completes multiple independent wingbeat cycles", async ({
  page,
}) => {
  const { rig } = await enterRig(page);
  const first = await rig.evaluate((node) => ({
    frame: Number(node.dataset.rigFrame),
    time: Number(node.dataset.rigTime),
  }));
  await rig.evaluate((node) => {
    const seen = new Set<string>();
    const timer = window.setInterval(() => {
      seen.add((node as HTMLElement).dataset.rigState || "");
    }, 100);
    (
      window as Window & { __rigTimer?: number; __rigStates?: Set<string> }
    ).__rigTimer = timer;
    (window as Window & { __rigStates?: Set<string> }).__rigStates = seen;
  });
  await page.waitForTimeout(22_000);
  const final = await rig.evaluate((node) => {
    const diagnostics = window as Window & {
      __rigTimer?: number;
      __rigStates?: Set<string>;
    };
    window.clearInterval(diagnostics.__rigTimer);
    return {
      frame: Number(node.dataset.rigFrame),
      time: Number(node.dataset.rigTime),
      states: [...(diagnostics.__rigStates ?? [])],
      deflection: Number(node.dataset.rigDeflection),
    };
  });
  expect(final.frame).toBeGreaterThan(first.frame + 250);
  expect(final.time).toBeGreaterThan(first.time + 18);
  expect(final.states).toEqual(
    expect.arrayContaining([
      "GLIDING",
      "UPSTROKE",
      "DOWNSTROKE",
      "STABILIZING",
    ]),
  );
  expect(Number.isFinite(final.deflection)).toBe(true);
});

test("Rig Lab samples both wings without mesh inversion or switching textures", async ({
  page,
}) => {
  const { rig } = await enterRig(page);
  const results = await page.evaluate(() => {
    const lab = (
      window as Window & {
        __PRIMAL_RIG_LAB__?: {
          configure(update: Record<string, unknown>): void;
          snapshot(): { deflection: number };
        };
      }
    ).__PRIMAL_RIG_LAB__!;
    const root = document.querySelector<HTMLElement>("[data-ptero-rig]")!;
    const canvas = root.querySelector<HTMLCanvasElement>("canvas")!;
    const gl = canvas.getContext("webgl")!;
    const samples = [];
    for (const pose of ["GLIDE", "UP", "DOWN"]) {
      for (const side of ["left", "right", "both"]) {
        lab.configure({ paused: true, pose, side });
        const pixels = new Uint8Array(canvas.width * canvas.height * 4);
        gl.readPixels(
          0,
          0,
          canvas.width,
          canvas.height,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          pixels,
        );
        let alpha = 0;
        for (let index = 3; index < pixels.length; index += 16)
          if (pixels[index] > 20) alpha++;
        samples.push({
          pose,
          side,
          deflection: lab.snapshot().deflection,
          leftArea: Number(canvas.dataset.leftTriangleArea),
          rightArea: Number(canvas.dataset.rightTriangleArea),
          alpha,
        });
      }
    }
    lab.configure({ pose: "AUTO", side: "both", paused: false });
    return samples;
  });
  expect(results).toHaveLength(9);
  for (const sample of results) {
    expect(sample.leftArea).toBeGreaterThan(0);
    expect(sample.rightArea).toBeGreaterThan(0);
    expect(sample.alpha).toBeGreaterThan(1000);
    expect(sample.deflection).toBe(
      sample.pose === "UP" ? 0.65 : sample.pose === "DOWN" ? -0.65 : 0,
    );
  }
  await expect(rig).toHaveAttribute("data-rig-ready", "true");
});

test("Motion off, Light quality, reduced motion and visibility stop the rig safely", async ({
  page,
}) => {
  const { scene, rig } = await enterRig(page);
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "Full", exact: true }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect
    .poll(() =>
      rig
        .locator("canvas")
        .evaluate((canvas) => (canvas as HTMLCanvasElement).width),
    )
    .toBeLessThanOrEqual(960);
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "On", exact: true }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(scene).toHaveAttribute("data-sky-running", "false");
  await expect(rig).toHaveAttribute("data-rig-deflection", "0.0000");
  expect(
    await rig
      .locator("canvas")
      .evaluate((canvas) => (canvas as HTMLCanvasElement).width),
  ).toBeLessThanOrEqual(960);
  const frozen = Number(await rig.getAttribute("data-rig-frame"));
  await page.waitForTimeout(350);
  expect(Number(await rig.getAttribute("data-rig-frame"))).toBe(frozen);
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "Off", exact: true }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(scene).toHaveAttribute("data-sky-running", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(scene).toHaveAttribute("data-sky-running", "false");
  await expect(rig).toHaveAttribute("data-rig-deflection", "0.0000");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(scene).toHaveAttribute("data-sky-running", "true");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(scene).toHaveAttribute("data-sky-running", "false");
});
