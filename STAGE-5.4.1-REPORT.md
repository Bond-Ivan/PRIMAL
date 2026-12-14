# PRIMAL — Stage 5.4.1 report

## Status and scope

Stage 5.4 was shown to the user and was not accepted. This correction addresses the final freshwater split-level phase and Chapter 04 Compare Scale in the existing `stage-5-river-of-armor` branch. It preserves the earlier river, Triceratops and crocodilian compositions, one Chapter 04 scroll section, ten discoveries and saved progress. Stage 5.5 and final Chapter 04 acceptance remain pending.

## Diagnosed causes

The earlier split Canvas was opaque and repainted both complete source plates above the DOM images. A failed or delayed full-frame draw could obscure the scenery. Its waterline moved only a few pixels, with little difference between the title beats. The split pointer variables moved the whole scene by approximately ±3.2 px horizontally and ±1.6 px vertically; the separate depth planes received no convincing differential response. The underwater plate also baked the malformed large fish into the image. Compare Scale used label rectangles and a stick figure, and its explanation could sit beneath the fixed footer.

## Descent and live water

`splitComposition.ts` maps the split phase to three photographic framings inside the same Chapter 04 section. At chapter progress 0.73, 0.84 and 0.97, measured central waterline positions are approximately 87%, 51% and 20% of viewport height. Between Two Worlds holds near the middle while the camera continues to descend on further scroll; reverse scroll restores the earlier view. There is no separate page or additional global chapter.

`SplitLevelEpisode` registers the above-water plate, a transparent cleaned underwater plate and a stable riverbed backing. The effects Canvas is transparent, so image loading or Canvas failure cannot paint an opaque black cover. One sampled per-column wave drives the DOM underwater clip, surface texture, the narrow refraction region and the optical line; this avoids double or disconnected water edges. The surface redraws narrow drifting source strips only in the open river area, leaving banks, trees and rigid rocks in their registered plates.

The split renderer reuses the chapter clock. It animates moving river texture, the continuous wave, sunlight and three soft rays, mask-limited caustic strokes, suspended particles and upward bubbles while scroll is stationary. The source rock geometry remains static. The caustics use `s04-split-caustics-mask.png`; the waterline uses the supplied alpha and grayscale masks. Full quality caps effect drawing near 30/s at 1600 px internal width; Light caps near 20/s at 1080 px with fewer effects. Motion off and reduced motion retain a static composition. Distant or hidden scenes stop drawing, and cleanup releases Canvas memory.

The desktop pointer amplitudes are ±16 px for the distant above-water plate, ±42 px for the underwater plate and ±28 px for the stable bed backing; vertical plate amplitudes are ±7 and ±16 px. Scroll changes framing and the visible underwater area. The Canvas, image transforms and caustic mask share the registered image rectangle, so light follows the stones. The mobile view relies on scroll and autonomous water/light motion instead of mouse parallax.

## Art and Compare Scale

A derivative `s04-split-underwater-clean.webp` removes the one large fish with tail-like ends at both sides using a feathered, same-depth donor region. Smaller existing fish remain in the plate. Their baked silhouettes cannot be rigged independently without moving a rectangle of water, so they are intentionally static. The original PNG is unchanged. A second derivative provides a stable riverbed beneath the moving transparent plate; local inspection found no visible rectangular repair or empty border.

Compare Scale now places recognizable whole-animal silhouettes on one 0–12 m ruler. The Triceratops silhouette uses the alpha contour of the existing full-body `triceratops-hero.png`; the adult human contour comes from Chapter 01's comparison art. A side-profile SVG illustrates the crocodilian with a long tail, four limbs, head, jaws and dorsal scutes. The visible lengths are approximately 9 m for Triceratops and an illustrative 10 m Deinosuchus reference; human height is 1.75 m. The same SVG units establish horizontal and vertical metre scale. The pictured crocodilian is not identified as Deinosuchus, and the artistic Triceratops is not measured from scene pixels. The interface links the Natural History Museum Triceratops directory and Cossette–Brochu (2020, DOI 10.1080/02724634.2020.1767638); source claims remain appropriately qualified.

The common dialog keeps its header and footer visible while the body scrolls. At 320×568, both animal tabs, ruler and close control remain inside the viewport, and the explanation and source can be reached by scrolling. Desktop and tablet fit without body scrolling at the inspected sizes.

## Visual and technical evidence

- Chromium reduced JPEG inspection at 1440×900, 768×1024 and 320×568: both worlds, waterline, fish, rays, riverbed and museum controls remain visible. The two Compare Scale subjects are distinct and no horizontal overflow was measured.
- Chromium and WebKit at 390×844: Light mode advanced the split draw counter over one stationary second (Chromium 6→22, WebKit 12→28). Motion off and reduced motion retained a complete static frame with one draw. All six inspected modes had zero horizontal overflow.
- With scroll and camera fixed at the middle view, the effect Canvas advanced 16→59 frames in 1.7 s and the wave moved 436.35→429.69 px. Sampled mean RGB change was 6.42 for the river surface, 1.91 in the underwater volume and 2.64 on masked caustic stones; the sky sample remained unchanged. These are software browser measurements, not physical device certification.
- Ten Chromium viewport sizes from 320×568 to 2560×1440 and three WebKit sizes were checked during implementation; images loaded without horizontal overflow. Current scene and comparison snapshots were checked at mobile, tablet and desktop sizes.

Source manifest: 43/43 original files match SHA-256. Runtime manifest: 24/24 files match SHA-256. Original art was not modified. Diagnostic screenshots remain outside the repository.

## Checks

- TypeScript: passed.
- ESLint: passed.
- Prettier: passed.
- Vitest: 24/24 passed.
- Playwright Chromium and WebKit: 148/148 passed (74 per browser, full suite).
- Production build: passed; existing Vite chunk-size advisory at 639.25 kB minified / 212.51 kB gzip.
- `git diff --check`: passed.

## Limits and changed areas

The source art supplies a composited underwater plate, so individual small fish and plants remain baked into it. The crocodilian scale figure is an illustrative silhouette, not a species-specific skeletal reconstruction. Physical phone and tablet hardware were not tested. Stage 5.5 remains unstarted.

Changed areas: `scripts/prepare-stage5-assets.py`, `public/assets-optimized/scene-04/`, `src/scenes/river/{splitComposition,SplitLevelEpisode,SplitLevel.module,splitWaterRuntime,RiverHotspots,RiverScaleComparison}`, shared exploration image and dialog styles, `tests/e2e/river-split.spec.ts`, the Stage 5 documents and this report.

## Scroll-order follow-up

A user review found that the diagonal crocodilian-to-split wipe left parts of the jaws on screen after the new river image appeared. The wipe is now a monotonic full-frame dissolve from chapter progress 65.5% to 70.5%; the outgoing Jaws copy fades with that dissolve and Approaching the Surface begins only once the split plate completely covers the crocodilian. All three split images decode with the Chapter 04 art before it becomes ready, preventing a first-visit image gap. The waterline then descends through Approaching the Surface, Between Two Worlds and Beneath the Surface without a second crocodilian view. Forward and reverse scroll order are covered by a dedicated Chromium/WebKit regression test. The delayed direct-hash correction now cancels when the user begins scrolling or other navigation, so it cannot pull the chapter back after the first interaction.

A second diagnostic found that the shared near-viewport observer could report Chapter 04 as offscreen after rapid resize while its rectangle was still inside the viewport. The chapter then unmounted its images and stopped updating progress at 34.5%, producing the disappearing/reappearing blocks the user described. `useNearViewport` now checks current section geometry on scroll, resize and observer notifications, and confirms a departure for 400 ms before unloading images and water effects. Three rounds across ten viewport sizes in both Chromium and WebKit produced zero stale progress, missing river worlds or transient world removals; the responsive regression test also requires the world to remain mounted.

After this last visibility correction, focused Playwright suites passed 32/32 for Chapter 04 and 42/42 for Dawn, Forest and Sky across Chromium and WebKit. TypeScript, ESLint, Prettier, Vitest 24/24, the production build and `git diff --check` were rerun. During the preceding full-suite diagnostic, 149/150 passed; the sole failed ripple-registration check traced to the transient unmount and passed in the final focused run. The full 150-test suite was not repeated after the 400 ms unload guard.

The user's 23:25 screen recording showed the Chapter 04 headings advancing through Between Two Worlds and Beneath the Surface while the picture remained the above-water river frame. Fresh Yandex Browser sessions at the recorded viewport rendered the split correctly, which points to an already-open tab with stale or inconsistent mounted component state. The split world no longer relies on a separate one-shot `splitMounted` state/ref pair; it mounts with the chapter and stays opacity-zero until its story transition. This also decodes the scene before the crocodilian-to-river handoff. An E2E assertion now checks that all three split images are mounted before the crocodilian encounter finishes.
