import { expect, test, type Page } from "./ready";

async function captureAudio(page: Page) {
  await page.addInitScript(() => {
    const native = window.Audio;
    const tracks: HTMLAudioElement[] = [];
    Object.defineProperty(window, "__mixTracks", { value: tracks });
    Object.defineProperty(window, "Audio", {
      configurable: true,
      value: function (src?: string) {
        const track = new native(src);
        tracks.push(track);
        return track;
      },
    });
  });
}

async function scrollChapter(page: Page, id: string, progress: number) {
  await page.evaluate(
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
}

async function wrapActiveLoop(page: Page, id: string) {
  await expect
    .poll(
      () =>
        page.evaluate((cue) => {
          const tracks = (
            window as unknown as Window & { __mixTracks: HTMLAudioElement[] }
          ).__mixTracks;
          return tracks.some(
            (track) =>
              track.src.endsWith(`/${cue}.m4a`) &&
              track.loop &&
              !track.paused &&
              Number.isFinite(track.duration) &&
              track.duration > 1,
          );
        }, id),
      { timeout: 15_000 },
    )
    .toBe(true);
  await page.evaluate((cue) => {
    const tracks = (
      window as unknown as Window & { __mixTracks: HTMLAudioElement[] }
    ).__mixTracks;
    const track = [...tracks]
      .reverse()
      .find((item) => item.src.endsWith(`/${cue}.m4a`))!;
    track.currentTime = track.duration - 0.35;
  }, id);
  await expect
    .poll(
      () =>
        page.evaluate((cue) => {
          const tracks = (
            window as unknown as Window & { __mixTracks: HTMLAudioElement[] }
          ).__mixTracks;
          const track = [...tracks]
            .reverse()
            .find((item) => item.src.endsWith(`/${cue}.m4a`))!;
          return (
            !track.paused && track.currentTime > 0 && track.currentTime < 1
          );
        }, id),
      { timeout: 10_000 },
    )
    .toBe(true);
}

test("all 14 production beds wrap through the active AudioEngine", async ({
  page,
}) => {
  await captureAudio(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Sound off" }).click();
  for (const [scene, progress, environment, cues] of [
    ["01", 0.4, "dawn", ["dawn-wind", "dawn-herd"]],
    ["02", 0.4, "forest", ["forest-bed", "forest-foliage"]],
    ["03", 0.4, "sky", ["sky-wind"]],
    ["04", 0.2, "river", ["river-flow"]],
    ["04", 0.93, "river-deep", ["river-deep"]],
    ["05", 0.4, "ocean", ["ocean-bed", "ocean-resonance"]],
    ["06", 0.4, "king", ["king-volcanic", "king-rumble"]],
  ] as const) {
    await scrollChapter(page, scene, progress);
    await expect(page.locator("html")).toHaveAttribute(
      "data-audio-environment",
      environment,
    );
    for (const cue of cues) await wrapActiveLoop(page, cue);
  }
  for (const [route, environment, cue] of [
    ["/archive", "archive", "archive-room"],
    ["/archive/dryosaurus", "species", "species-room"],
    ["/about", "about", "about-air"],
  ] as const) {
    await page.goto(route);
    await page.getByRole("button", { name: "Start sound" }).click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-audio-environment",
      environment,
    );
    await wrapActiveLoop(page, cue);
  }
});

test("river phase follows the waterline and five chapter fades stay bounded", async ({
  page,
}) => {
  await captureAudio(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Sound off" }).click();
  for (const [scene, progress, environment] of [
    ["01", 0.4, "dawn"],
    ["02", 0.4, "forest"],
    ["03", 0.4, "sky"],
    ["04", 0.2, "river"],
    ["04", 0.93, "river-deep"],
    ["05", 0.4, "ocean"],
    ["06", 0.4, "king"],
    ["05", 0.4, "ocean"],
    ["04", 0.2, "river"],
    ["03", 0.4, "sky"],
    ["02", 0.4, "forest"],
    ["01", 0.4, "dawn"],
  ] as const) {
    await scrollChapter(page, scene, progress);
    await expect(page.locator("html")).toHaveAttribute(
      "data-audio-environment",
      environment,
    );
    const active = await page.evaluate(() => {
      const tracks = (
        window as unknown as Window & { __mixTracks: HTMLAudioElement[] }
      ).__mixTracks;
      return tracks.filter((track) => track.loop && !track.paused).length;
    });
    expect(active).toBeLessThanOrEqual(4);
  }
  await page.getByRole("button", { name: "Sound on" }).click();
  await expect(page.locator("[data-audio-status]")).toHaveAttribute(
    "data-audio-status",
    "off",
  );
  await expect
    .poll(() =>
      page.evaluate(() => {
        const tracks = (
          window as unknown as Window & { __mixTracks: HTMLAudioElement[] }
        ).__mixTracks;
        return tracks.filter((track) => track.loop && !track.paused).length;
      }),
    )
    .toBe(0);
});
