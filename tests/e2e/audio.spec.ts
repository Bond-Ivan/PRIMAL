import { expect, test } from "./ready";

test("sound requires an explicit gesture, keeps volume, and never autoplays on reload", async ({
  page,
}) => {
  await page.goto("/");
  const control = page.locator("[data-audio-status]");
  await expect(control).toHaveAttribute("data-audio-status", "off");
  await expect(page.getByRole("button", { name: "Sound off" })).toBeVisible();
  expect(await page.locator("audio").count()).toBe(0);
  await page.getByRole("button", { name: "Sound off" }).click();
  await expect(control).toHaveAttribute("data-audio-status", "ready");
  await expect(control).toHaveAttribute("data-audio-library", "installed");
  await page.getByRole("button", { name: "Adjust sound volume" }).click();
  const slider = page.getByRole("slider", { name: "Volume" });
  await slider.fill("35");
  await expect(slider).toHaveValue("35");
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("primal-preferences")!).volume,
    ),
  ).toBe(0.35);
  await page.reload();
  await expect(control).toHaveAttribute("data-audio-status", "locked");
  await expect(page.getByRole("button", { name: "Start sound" })).toBeVisible();
  expect(await page.locator("audio").count()).toBe(0);
  await page.getByRole("button", { name: "Start sound" }).click();
  await expect(control).toHaveAttribute("data-audio-status", "ready");
  await page.getByRole("button", { name: "Sound on" }).click();
  await expect(control).toHaveAttribute("data-audio-status", "off");
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("primal-preferences")!).soundEnabled,
    ),
  ).toBe(false);
});

test("blocked playback remains recoverable without trapping navigation", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const Native = window.AudioContext;
    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      value: class extends Native {
        resume() {
          return Promise.reject(new Error("gesture blocked"));
        }
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Sound off" }).click();
  await expect(page.locator("[data-audio-status]")).toHaveAttribute(
    "data-audio-status",
    "blocked",
  );
  await expect(page.getByText(/Playback was blocked/)).toBeVisible();
  await page
    .getByRole("link", { name: "Archive", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/archive$/);
});

test("audio environment follows six chapters and museum routes in both directions", async ({
  page,
}) => {
  await page.goto("/");
  for (const [id, name] of [
    ["01", "dawn"],
    ["02", "forest"],
    ["03", "sky"],
    ["04", "river"],
    ["05", "ocean"],
    ["06", "king"],
    ["05", "ocean"],
    ["02", "forest"],
  ] as const) {
    await page.evaluate((sceneId) => {
      const scene = document.querySelector<HTMLElement>(
        `[data-scene="${sceneId}"]`,
      )!;
      scrollTo({
        top: scene.offsetTop + scene.offsetHeight / 2 - innerHeight / 2,
        behavior: "instant",
      });
    }, id);
    await expect
      .poll(() => page.locator("html").getAttribute("data-audio-environment"))
      .toMatch(new RegExp(`^${name}${name === "river" ? "(-deep)?" : ""}$`));
  }
  for (const [route, environment] of [
    ["/archive", "archive"],
    ["/archive/dryosaurus", "species"],
    ["/about", "about"],
    ["/", "dawn"],
  ]) {
    await page.goto(route);
    await expect(page.locator("html")).toHaveAttribute(
      "data-audio-environment",
      environment,
    );
  }
});

test("dialog and tab visibility update the shared audio lifecycle", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open settings" }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-audio-ducked",
    "true",
  );
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-audio-ducked",
    "false",
  );
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.locator("html")).toHaveAttribute(
    "data-audio-hidden",
    "true",
  );
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.locator("html")).toHaveAttribute(
    "data-audio-hidden",
    "false",
  );
});

test("all 18 installed files decode at 48 kHz in the browser", async ({
  page,
}) => {
  await page.goto("/");
  const result = await page.evaluate(async () => {
    const ids = [
      "dawn-wind",
      "dawn-herd",
      "forest-bed",
      "forest-foliage",
      "sky-wind",
      "sky-wingbeats",
      "river-flow",
      "river-deep",
      "river-crocodilian",
      "ocean-bed",
      "ocean-resonance",
      "king-volcanic",
      "king-rumble",
      "king-breath",
      "king-roar",
      "archive-room",
      "species-room",
      "about-air",
    ];
    const context = new AudioContext({ sampleRate: 48000 });
    const decoded: string[] = [];
    try {
      for (const id of ids) {
        const response = await fetch(`/audio/${id}.m4a`);
        if (!response.ok) throw new Error(`${id}: HTTP ${response.status}`);
        const buffer = await context.decodeAudioData(
          await response.arrayBuffer(),
        );
        if (buffer.sampleRate !== 48000 || buffer.duration <= 0)
          throw new Error(`${id}: invalid decoded audio`);
        decoded.push(id);
      }
    } finally {
      await context.close();
    }
    return decoded;
  });
  expect(result).toHaveLength(18);
});

test("library remains lazy until sound is explicitly enabled", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/audio/") && request.url().endsWith(".m4a"))
      requests.push(request.url());
  });
  await page.goto("/");
  expect(requests).toHaveLength(0);
  await page.getByRole("button", { name: "Sound off" }).click();
  await expect.poll(() => requests.length).toBeGreaterThan(0);
  expect(requests.every((url) => url.includes("/audio/dawn-"))).toBe(true);
});

test("looping stream wraps in the active AudioEngine", async ({ page }) => {
  await page.addInitScript(() => {
    const native = window.Audio;
    const tracks: HTMLAudioElement[] = [];
    Object.defineProperty(window, "__audioTracks", { value: tracks });
    Object.defineProperty(window, "Audio", {
      configurable: true,
      value: function (src?: string) {
        const track = new native(src);
        tracks.push(track);
        return track;
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Sound off" }).click();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const tracks = (
          window as unknown as Window & { __audioTracks: HTMLAudioElement[] }
        ).__audioTracks;
        return (
          tracks.find((track) => track.src.includes("dawn-wind"))?.readyState ??
          0
        );
      }),
    )
    .toBeGreaterThan(0);
  await page.evaluate(() => {
    const tracks = (
      window as unknown as Window & { __audioTracks: HTMLAudioElement[] }
    ).__audioTracks;
    const wind = tracks.find((track) => track.src.includes("dawn-wind"))!;
    wind.currentTime = wind.duration - 0.3;
  });
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const tracks = (
            window as unknown as Window & { __audioTracks: HTMLAudioElement[] }
          ).__audioTracks;
          const wind = tracks.find((track) => track.src.includes("dawn-wind"))!;
          return (
            wind.loop &&
            !wind.paused &&
            wind.currentTime < 1 &&
            wind.currentTime > 0
          );
        }),
      { timeout: 10_000 },
    )
    .toBe(true);
});

test("animal events follow visual phases and resist scroll jitter", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const native = window.Audio;
    const sources: string[] = [];
    Object.defineProperty(window, "__audioSources", { value: sources });
    Object.defineProperty(window, "Audio", {
      configurable: true,
      value: function (src?: string) {
        if (src) sources.push(src);
        return new native(src);
      },
    });
  });
  const count = async (id: string) =>
    page.evaluate(
      (cue) =>
        (
          window as unknown as Window & { __audioSources: string[] }
        ).__audioSources.filter((src) => src.includes(`/${cue}.m4a`)).length,
      id,
    );
  const scrollChapter = async (id: string, progress: number) =>
    page.evaluate(
      ({ id, progress }) => {
        const scene = document.querySelector<HTMLElement>(
          `[data-scene="${id}"]`,
        )!;
        scrollTo({
          top: scene.offsetTop + (scene.offsetHeight - innerHeight) * progress,
          behavior: "instant",
        });
      },
      { id, progress },
    );
  await page.goto("/");
  await page.getByRole("button", { name: "Sound off" }).click();

  await scrollChapter("03", 0.35);
  await expect(page.locator("html")).toHaveAttribute(
    "data-audio-environment",
    "sky",
  );
  await expect
    .poll(() => count("sky-wingbeats"), { timeout: 15_000 })
    .toBeGreaterThan(0);

  await scrollChapter("04", 0.62);
  await expect(page.locator("html")).toHaveAttribute(
    "data-audio-environment",
    /river/,
  );
  await expect
    .poll(() => count("river-crocodilian"), { timeout: 8_000 })
    .toBe(1);

  await scrollChapter("06", 0.4);
  await expect(page.locator("html")).toHaveAttribute(
    "data-audio-environment",
    "king",
  );
  await expect.poll(() => count("king-breath"), { timeout: 8_000 }).toBe(1);
  await scrollChapter("06", 0.8);
  await expect.poll(() => count("king-roar"), { timeout: 8_000 }).toBe(1);
  await scrollChapter("06", 0.74);
  await scrollChapter("06", 0.78);
  expect(await count("king-roar")).toBe(1);
});
