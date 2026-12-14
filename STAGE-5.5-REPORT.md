# PRIMAL — Stage 5.5 final Chapter 04 audit

## Checkpoint and working directory

The active Git checkout is `/Users/ruabaie/Desktop/primal-before-humanity-stage-3.2`, on `stage-5-river-of-armor` at the initial HEAD `a7e45fb`. `git worktree list` showed this checkout as the only worktree. Its pre-existing uncommitted Stage 5.4 changes were preserved, including the required untracked split WebP. The Stage 5.4.3 recovery had been completed in a separate Documents working copy without `.git`; a checksum dry run found exactly eleven changed source files and its report relative to Desktop. Those verified files were copied into the Desktop branch without replacing any other files. The original dirty patch, status, untracked WebP and latest 5.4.3 files are preserved outside Git under `recovery/stage-5.5-before/` in the Documents copy. No reset, deletion, push or deployment was performed.

The superseded Documents Vite process was stopped. The current server on port 4177 runs from the Desktop checkout; `lsof` confirmed PID 31774 and its cwd, and the local page returned HTTP 200. The live preview is `http://127.0.0.1:4177/#river-of-armor`.

## Audit findings and changes

No P0 or P1 product defect was confirmed. The accepted river art, animal layout, water runtimes, crocodilian shot, split and deep plates, camera amplitudes, timeline, museum components and saved-progress code were left unchanged during Stage 5.5. The full first Chromium E2E run exposed six outdated assertions in `river-split.spec.ts`: they expected the deleted black exit overlay, whole-scene opacity handoff, a removed approach title and hotspot visibility during a transition rather than a stable inspection window. The tests now assert the actual masked reveal, one active plate, a nonblack underwater exit, clickable stable-window hotspots and retained scroll position. A two-browser matrix checks the two underwater inspection states at all ten requested viewport sizes.

The current chapter remains one 650svh desktop/tablet or 620svh mobile section with one sticky 100svh viewport and the `04 / 08` indicator throughout. Existing river, Triceratops and crocodilian pacing is retained. The jaws-to-split reveal covers chapter progress 0.655–0.705; split inspection is stable at 0.715–0.815; descent begins immediately afterward, crosses a brief water wash around 0.895 and reaches stable full submersion by 0.930. There is no standalone Approaching the Surface stop.

## Visual and museum checks

In the in-app browser, a forward passage and a reverse passage were inspected at actual scroll positions. River Approach retained moving reflections, sunlight and foreground depth; both Triceratops remained grounded in the river; the crocodilian appeared as a connected head and progressed to the open jaws. At the jaws-to-split boundary, the new underwater view rose with one waterline. Between Two Worlds showed forest, river, fish, bed, moving waterline, rays, caustics, bubbles and suspended material. Beneath the Surface used only the deep plate, with no above-water forest, doubled fish or empty lower edge. The deep image remained visible through progress 0.998 and into the normal Chapter 05 handoff; reversing restored prior shots. A rapid scroll from chapter start also reached the deep scene without a blank frame.

Direct visual checks were made at 1440 × 900, 768 × 1024 and 390 × 844. The mobile split and deep scenes retained readable headings, visible projected markers, the wide museum actions and `04 / 08` with no horizontal overflow. The ten-size Chromium/WebKit acceptance matrix covered 1280 × 800, 1440 × 900, 1920 × 1080, 2560 × 1440, 768 × 1024, 1024 × 768, 320 × 568, 390 × 844, 402 × 874 and 440 × 956. Both underwater states kept their image, museum controls and at least one directly visible marker at every size, with at most 1 px measured document overflow. This is browser emulation, not physical-device certification.

Chapter 04 still has 14 stable Field Note IDs. The five underwater topics are Water & Air, Freshwater Ecosystems, Ancient Freshwater Fish, Sunlight Underwater and Life on the Riverbed, with the prior ecosystem note expanded rather than duplicated. The clicked fish marker opened its sourced note at the same scroll position; Field Notes and Expedition Journal opened, and the journal listed 9/14 saved notes in the audited browser session. Compare Scale showed whole Triceratops and crocodilian silhouettes beside the 1.75 m human on one metric ruler, with source links and explicit approximate-size caveats. The automated mobile flow independently checked note opening, preserved scroll, journal state and storage after reload. Previously accepted Chapters 01–03 remain unchanged in code.

## Motion, performance and technical checks

Each underwater state was observed stationary for 20 seconds with Motion on. In the in-app browser under concurrent E2E load, the split effects Canvas advanced from 263 to 631 draws (18.4/s) and its wave/camera values changed. In a separately settled deep state it advanced from 1663 to 2019 draws (17.8/s) and the camera values changed. These are observed draw counts, not a device FPS guarantee. Existing E2E checks cover Motion off, Light quality, reduced motion, image fallback, pointer response and the river water runtime stopping off scene and reinitializing on return. The split runtime disposes its Canvas resource when the chapter is no longer near; the river WebGL runtime disposes its context on teardown. This audit did not collect reliable long-task or heap telemetry, so no numerical memory or long-task claim is made.

The production build reports a nonblocking 644.08 kB minified JavaScript chunk warning. The complete verification results are below.

## Final verification

The first parallel E2E run exposed timing failures in older animation tests under four workers and was stopped. Five affected Chromium tests passed in isolation (5/5). A sequential run then passed 154/156; the two WebKit failures were immediate assertions before a requestAnimationFrame updated Chapter 04 markers and Chapter 03 camera data. The tests now poll for the same original conditions and thresholds. Both assertions passed twice in both browsers (8/8), followed by a complete sequential Chromium/WebKit run: **156/156 passed in 12.8 minutes**.

After the Stage 5.5 files were moved into the Desktop checkout, Prettier, TypeScript typecheck, ESLint, all 24 Vitest unit/component tests, the production build and `git diff --check` passed. No confirmed P0 or P1 product defect remains from this audit.

## Scope and limitations

The corrected fish artwork was retained without species-level identification; the fish baked into its plate remain unrigged. Chapters 05–08 and their 01–08 navigation remain as before. No new image, sound, dependency, animation mechanism, global refactor, route or future-chapter scope was introduced. The user gave final visual acceptance on 2026-12-09. The build chunk warning and lack of physical-device certification remain documented limitations.

Stage 5.5 — Completed and accepted by the user. Chapter 04 — Visually accepted.

## Final user acceptance — 2026-12-09

The user formally accepted the current River of Armor implementation and Stage 5.5. The accepted technical base is local checkpoint `dff3b43` on `stage-5-river-of-armor`. Final acceptance requires documentation status updates only; no Chapter 04 source, art, navigation or runtime was changed. The approved future product direction has six full chapters: Dawn of Titans; The Ancient Forest; Masters of the Sky; River of Armor; Into the Depths (ancient sea and mosasaur); and The King of the Cretaceous (Tyrannosaurus and volcanic setting). Each of the last two is capped at three full cinematic scenes. The current 01–08 site structure remains unchanged until a separate implementation task. Flying Leaves System remains postponed. For the final acceptance checkpoint, TypeScript, ESLint, Prettier, 24 Vitest unit/component tests and the production build passed; a fresh sequential Playwright run passed 156/156 Chromium and WebKit tests in 13.1 minutes. Only documentation changed after the accepted technical checkpoint.

## Changed files

Stage 5.5 changed only test synchronization and documentation: `tests/e2e/river-split.spec.ts`, `tests/e2e/sky-motion.spec.ts`, `STAGE-5.5-REPORT.md`, `PROGRESS.md`, `STAGE-5-MASTER-SPEC.md` and `ROADMAP.md`. The Desktop checkout also received the verified Stage 5.4.3 recovery and preserved earlier uncommitted Stage 5.4/5.4.1 work. The complete local checkpoint contains:

- Documentation: `ANIMATION-ARCHITECTURE.md`, `ARCHITECTURE.md`, `PROGRESS.md`, `ROADMAP.md`, `STAGE-5-MASTER-SPEC.md`, `STAGE-5.4-REPORT.md`, `STAGE-5.4.1-REPORT.md`, `STAGE-5.4.3-REPORT.md`, `STAGE-5.5-REPORT.md`.
- Source: `src/hooks/useNearViewport.ts`, `src/scenes/Scene04RiverOfArmor.tsx`, `src/scenes/dawn/exploration/{ExplorationActions.tsx,assets.ts,content.ts}`, `src/scenes/river/{River.module.scss,RiverHotspots.tsx,SplitLevel.module.scss,SplitLevelEpisode.tsx,riverChapterTimeline.ts,splitComposition.ts,splitWaterRuntime.ts}`.
- Tests: `tests/e2e/{river-chapter.spec.ts,river-split.spec.ts,sky-motion.spec.ts}`.
- Assets: `public/assets-optimized/scene-04/{manifest.json,s04-split-level-clean-prototype.webp}`.
