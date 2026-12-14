import { expect, test, type Page } from "./ready";
import { oceanNotes } from "../../src/scenes/dawn/exploration/content";

async function enter(page: Page, progress: number) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const scene = page.locator("#into-the-depths");
  await seek(page, progress);
  await expect(scene).toHaveAttribute("data-ready", "true");
  return scene;
}

async function seek(page: Page, progress: number) {
  const target = progress * 100;
  for (let attempt = 0; attempt < 4; attempt++) {
    await page.evaluate((value) => {
      const scene = document.querySelector<HTMLElement>("#into-the-depths")!;
      scrollTo({
        top: scene.offsetTop + (scene.offsetHeight - innerHeight) * value,
        behavior: "instant",
      });
    }, progress);
    await page.waitForTimeout(220);
    const current = Number(
      await page.locator("#into-the-depths").getAttribute("data-progress"),
    );
    if (Math.abs(current - target) > 1) continue;
    await page.waitForTimeout(220);
    const settled = Number(
      await page.locator("#into-the-depths").getAttribute("data-progress"),
    );
    if (Math.abs(settled - target) <= 1) return;
  }
  throw new Error(`Ocean camera did not settle at ${target}%`);
}

async function closePanel(page: Page) {
  await page.locator("[data-dialog-close]").click();
  await expect(page.locator("[data-museum-dialog]")).toHaveCount(0);
  await page.waitForTimeout(80);
  await expect(page.locator("[data-ocean-museum-actions]")).toHaveAttribute(
    "aria-hidden",
    "false",
  );
}

async function clickMarker(page: Page, id: string) {
  const marker = page.locator(`[data-ocean-hotspot="${id}"]`);
  await expect(marker).toBeVisible();
  let box = await marker.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.waitForTimeout(80);
  box = await marker.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
}

test("all ocean discoveries open by actual clicks, save once and survive reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const scene = await enter(page, 0.13);
  expect(oceanNotes).toHaveLength(7);
  expect(new Set(oceanNotes.map((note) => note.id)).size).toBe(7);
  await expect(page.locator("main > section[id]")).toHaveCount(6);
  await expect(scene).toHaveAttribute("data-ocean-museum-mode", "ancient");

  await clickMarker(page, "s05-ocean");
  await expect(page.locator('[data-panel="note"]')).toHaveAttribute(
    "data-note-id",
    "s05-ocean",
  );
  await closePanel(page);
  await seek(page, 0.9);
  await expect(scene).toHaveAttribute("data-ocean-museum-mode", "leviathan");
  for (const id of [
    "s05-jaws",
    "s05-teeth",
    "s05-flippers",
    "s05-tail",
    "s05-breathing",
  ]) {
    await clickMarker(page, id);
    await expect(page.locator('[data-panel="note"]')).toHaveAttribute(
      "data-note-id",
      id,
    );
    await closePanel(page);
  }

  await page
    .locator('[data-ocean-museum-actions] button[aria-label="Field Notes"]')
    .click();
  await expect(page.locator('[data-panel="note"]')).toHaveAttribute(
    "data-note-id",
    "s05-jaws",
  );
  await closePanel(page);
  await page
    .locator('[data-ocean-museum-actions] button[aria-label="Compare Scale"]')
    .click();
  await expect(page.locator("[data-ocean-scale]")).toBeVisible();
  await expect(page.locator('[data-ocean-silhouette="mosasaur"]')).toHaveCount(
    1,
  );
  const metres = await page.locator("[data-ocean-scale]").evaluate((panel) => {
    const animal = panel
      .querySelector('[data-ocean-silhouette="mosasaur"]')!
      .getBoundingClientRect();
    const human = panel
      .querySelector("[data-ocean-human]")!
      .getBoundingClientRect();
    return (animal.width / human.height) * 1.75;
  });
  expect(Math.abs(metres - 12)).toBeLessThan(0.2);
  await expect(page.locator("[data-ocean-scale] a")).toHaveCount(2);
  await closePanel(page);
  await page
    .locator(
      '[data-ocean-museum-actions] button[aria-label="Expedition Journal"]',
    )
    .click();
  await expect(
    page.locator('[data-panel="journal"] [role="progressbar"]'),
  ).toHaveAttribute("aria-valuenow", "7");
  await closePanel(page);

  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("primal.discovery.v1") || "null"),
  );
  expect(
    saved.discoveredNoteIds.filter((id: string) => id.startsWith("s05-")),
  ).toHaveLength(7);
  await page.reload({ waitUntil: "domcontentloaded" });
  await seek(page, 0.9);
  await expect(scene).toHaveAttribute("data-ready", "true");
  await clickMarker(page, "s05-jaws");
  await closePanel(page);
  const restored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("primal.discovery.v1") || "null"),
  );
  expect(
    restored.discoveredNoteIds.filter((id: string) => id.startsWith("s05-")),
  ).toHaveLength(7);
  expect(errors).toEqual([]);
});

test("all seven Field Notes switch to matching source crops in both directions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const scene = await enter(page, 0.9);
  await scene.getByRole("button", { name: "Field Notes" }).click();
  const expected = [
    ["s05-jaws", "s05-note-jaws.png"],
    ["s05-teeth", "s05-note-teeth.png"],
    ["s05-flippers", "s05-note-flippers.png"],
    ["s05-tail", "s05-note-tail.png"],
    ["s05-breathing", "s05-note-breathing.png"],
    ["s05-scale", "s05-mosasaur-master.webp"],
    ["s05-ocean", "s05-ocean-base.webp"],
  ] as const;
  const note = page.locator('[data-panel="note"]');
  for (const [id, filename] of expected) {
    await expect(note).toHaveAttribute("data-note-id", id);
    const image = note.locator("figure img");
    await expect(image).toHaveAttribute(
      "src",
      new RegExp(filename.replace(".", "\\.")),
    );
    await expect
      .poll(() =>
        image.evaluate((node) => (node as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
    if (id === "s05-scale") {
      expect(
        await image.evaluate((node) => getComputedStyle(node).objectFit),
      ).toBe("contain");
    }
    if (id !== "s05-ocean")
      await page.getByRole("button", { name: "Next" }).click();
  }
  for (const [id] of [...expected].reverse().slice(1)) {
    await page.getByRole("button", { name: "Previous" }).click();
    await expect(note).toHaveAttribute("data-note-id", id);
  }
  await closePanel(page);
});

test("mesh markers follow nine posed frames through the camera transform", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page, 0.9);
  await expect(scene.locator('[data-ocean-layer="mosasaur"]')).toHaveAttribute(
    "data-rig-active",
    "true",
  );
  const ids = ["s05-jaws", "s05-flippers", "s05-tail"] as const;
  for (let degrees = 0; degrees <= 360; degrees += 45) {
    const seconds = (degrees / 360) * 4.8;
    await scene.evaluate(
      (node, value) =>
        node.setAttribute("data-ocean-pose-seconds", String(value)),
      seconds,
    );
    await page.waitForTimeout(160);
    const geometry = await scene.evaluate(async (node, seconds) => {
      const rigModulePath = "/src/scenes/ocean/mosasaurPose.ts";
      const { createMosasaurRig, mosasaurConfig } = await import(
        /* @vite-ignore */ rigModulePath
      );
      const viewport = node
        .querySelector("[data-ocean-viewport]")!
        .getBoundingClientRect();
      const canvas = node
        .querySelector("[data-ocean-rig]")!
        .getBoundingClientRect();
      const strength = Number(
        (node.querySelector("[data-ocean-rig]") as HTMLCanvasElement).dataset
          .rigStrength,
      );
      const rig = createMosasaurRig();
      rig.poseAtTime(seconds, strength);
      return {
        viewport: { left: viewport.left, top: viewport.top },
        canvas: {
          left: canvas.left,
          top: canvas.top,
          width: canvas.width,
          height: canvas.height,
        },
        strength,
        markers: Object.fromEntries(
          [
            ...node.querySelectorAll<HTMLButtonElement>("[data-ocean-hotspot]"),
          ].map((button) => [
            button.dataset.oceanHotspot,
            {
              x: Number(button.dataset.anchorX),
              y: Number(button.dataset.anchorY),
              hidden: button.hidden,
            },
          ]),
        ),
        projected: Object.fromEntries(
          [
            ["s05-jaws", [570, 276]],
            ["s05-flippers", [1130, 570]],
            ["s05-tail", [2030, 130]],
          ].map(([id, source]) => [
            id,
            rig.projectSourcePoint(source[0], source[1]),
          ]),
        ),
        textureSize: mosasaurConfig.texture.size,
      };
    }, seconds);
    for (const id of ids) {
      const projected = geometry.projected[id] as number[];
      const x =
        geometry.canvas.left +
        (projected[0] / geometry.textureSize[0]) * geometry.canvas.width -
        geometry.viewport.left;
      const y =
        geometry.canvas.top +
        (projected[1] / geometry.textureSize[1]) * geometry.canvas.height -
        geometry.viewport.top;
      expect(geometry.markers[id].hidden).toBe(false);
      expect(Math.abs(geometry.markers[id].x - x)).toBeLessThan(2);
      expect(Math.abs(geometry.markers[id].y - y)).toBeLessThan(2);
    }
  }
});

test("inspection steadies swimming while a marker is hovered", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page, 0.9);
  const canvas = scene.locator("[data-ocean-rig]");
  await expect(canvas).toHaveAttribute("data-rig-strength", /0\.[89]/);
  const before = Number(await canvas.getAttribute("data-rig-strength"));
  const marker = scene.locator('[data-ocean-hotspot="s05-flippers"]');
  await expect(marker).toBeVisible();
  await expect
    .poll(
      async () => {
        // The hotspot follows the swimming mesh, so keep the pointer over its
        // current position while the inspection blend settles.
        const box = await marker.boundingBox();
        if (!box) return 0;
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        return Number(await scene.getAttribute("data-ocean-inspection-blend"));
      },
      { timeout: 5000, intervals: [50, 100, 100] },
    )
    .toBeGreaterThan(0.7);
  const inspecting = Number(await canvas.getAttribute("data-rig-strength"));
  expect(inspecting).toBeLessThan(before * 0.8);
  await expect(marker).toBeVisible();
  await clickMarker(page, "s05-flippers");
  await expect(page.locator('[data-panel="note"]')).toHaveAttribute(
    "data-note-id",
    "s05-flippers",
  );
  await closePanel(page);
  await expect(scene).toHaveAttribute("data-ocean-nature-running", "true");
});

test("museum controls fit the accepted desktop, tablet and mobile viewports", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  for (const [width, height] of [
    [1280, 800],
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
    [768, 1024],
    [1024, 768],
    [320, 568],
    [390, 844],
    [402, 874],
    [440, 956],
    [844, 390],
  ]) {
    await test.step(`${width} × ${height}`, async () => {
      await page.setViewportSize({ width, height });
      await seek(page, 0.9);
      await expect(page.locator("[data-ocean-museum-actions]")).toHaveAttribute(
        "aria-hidden",
        "false",
      );
      const state = await page.locator("#into-the-depths").evaluate((scene) => {
        const actions = scene
          .querySelector("[data-ocean-museum-actions]")!
          .getBoundingClientRect();
        return {
          actions: {
            left: actions.left,
            right: actions.right,
            top: actions.top,
            bottom: actions.bottom,
          },
          overflow: document.documentElement.scrollWidth - innerWidth,
          markers: [
            ...scene.querySelectorAll<HTMLButtonElement>(
              "[data-ocean-hotspot]",
            ),
          ].filter((button) => !button.hidden).length,
        };
      });
      expect(state.actions.left).toBeGreaterThanOrEqual(0);
      expect(state.actions.right).toBeLessThanOrEqual(width + 1);
      expect(state.actions.top).toBeGreaterThanOrEqual(0);
      expect(state.actions.bottom).toBeLessThanOrEqual(height + 1);
      expect(state.overflow).toBeLessThanOrEqual(1);
      expect(state.markers).toBeGreaterThanOrEqual(
        width <= 700 ? 2 : height <= 400 ? 3 : 4,
      );
    });
  }
});

test("reverse navigation from Chapter 06 restores both research states", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await enter(page, 0.9);
  await expect(scene.locator('[data-ocean-hotspot="s05-tail"]')).toBeVisible();
  await page.evaluate(() => {
    const next = document.querySelector<HTMLElement>(
      "#the-king-of-the-cretaceous",
    )!;
    scrollTo({ top: next.offsetTop + innerHeight * 0.2, behavior: "instant" });
  });
  await expect(page.locator("#the-king-of-the-cretaceous")).toBeVisible();
  await seek(page, 0.9);
  await expect(scene).toHaveAttribute("data-ocean-museum-mode", "leviathan");
  await expect(scene.locator('[data-ocean-hotspot="s05-tail"]')).toBeVisible();
  await expect(page.locator("[data-ocean-museum-actions]")).toHaveAttribute(
    "aria-hidden",
    "false",
  );
  await seek(page, 0.13);
  await expect(scene).toHaveAttribute("data-ocean-museum-mode", "ancient");
  await expect(scene.locator('[data-ocean-hotspot="s05-ocean"]')).toBeVisible();
});

test.describe("touch exploration", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("tap opens an anatomical note without losing the camera", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const scene = await enter(page, 0.9);
    const before = Number(await scene.getAttribute("data-progress"));
    const jaws = scene.locator('[data-ocean-hotspot="s05-jaws"]');
    await expect(jaws).toBeVisible();
    const box = await jaws.boundingBox();
    expect(box).not.toBeNull();
    await page.touchscreen.tap(
      box!.x + box!.width / 2,
      box!.y + box!.height / 2,
    );
    await expect(page.locator('[data-panel="note"]')).toHaveAttribute(
      "data-note-id",
      "s05-jaws",
    );
    await page.locator("[data-dialog-close]").tap();
    await expect(page.locator("[data-museum-dialog]")).toHaveCount(0);
    await expect(scene).toHaveAttribute("data-ocean-museum-mode", "leviathan");
    await expect
      .poll(async () =>
        Math.abs(Number(await scene.getAttribute("data-progress")) - before),
      )
      .toBeLessThan(2);
  });
});

test("small screens retain notes, comparison and journal when markers are dense", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() =>
    localStorage.setItem(
      "primal-preferences",
      JSON.stringify({ motionEnabled: false, quality: "light" }),
    ),
  );
  const scene = await enter(page, 0.9);
  await expect(scene.locator('[data-ocean-hotspot="s05-jaws"]')).toBeVisible();
  await scene.locator('[data-ocean-hotspot="s05-jaws"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-panel="note"]')).toHaveAttribute(
    "data-note-id",
    "s05-jaws",
  );
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-museum-dialog]")).toHaveCount(0);
  await expect(scene).toHaveAttribute("data-ocean-museum-mode", "leviathan");
  const list = scene.locator("[data-ocean-museum-actions] details");
  await list.locator("summary").click();
  await list.getByRole("button", { name: "Teeth and diet" }).click();
  await expect(page.locator('[data-panel="note"]')).toHaveAttribute(
    "data-note-id",
    "s05-teeth",
  );
  await page
    .locator("[data-dialog-body]")
    .evaluate((body) => (body.scrollTop = body.scrollHeight));
  const sourceBottom = await page
    .locator('[data-panel="note"] a[href]')
    .last()
    .evaluate((link) => link.getBoundingClientRect().bottom);
  const footerTop = await page
    .locator("[data-dialog-footer]")
    .evaluate((footer) => footer.getBoundingClientRect().top);
  expect(sourceBottom).toBeLessThan(footerTop);
  await closePanel(page);
  await scene
    .locator('[data-ocean-museum-actions] button[aria-label="Compare Scale"]')
    .click();
  await expect(page.locator("[data-ocean-scale]")).toBeVisible();
  await closePanel(page);
  await scene
    .locator(
      '[data-ocean-museum-actions] button[aria-label="Expedition Journal"]',
    )
    .click();
  await expect(
    page.locator('[data-panel="journal"] [role="progressbar"]'),
  ).toHaveAttribute("aria-valuenow", "3");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
});
