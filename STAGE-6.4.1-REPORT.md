# Stage 6.4.1 — Museum Interface Refinement

## Scope and checkpoint

- Working repository: `/Users/ruabaie/Desktop/primal-before-humanity-stage-3.2`, branch `stage-6-into-the-depths`; starting HEAD `66f02c7` (Stage 6.3).
- The approved Chapter 05 ocean, mesh rig, caustics, fish, particles, camera, chapter length and transitions were not changed. Previous chapter scene art and the `primal.discovery.v1` progress schema were retained. The user subsequently accepted Chapter 05 and Stage 6 on 2026-12-09; see `STAGE-6.4-REPORT.md`.

## Why museum scrolling failed

`MuseumDialog` already had a bounded flex body with `min-height: 0`, `overflow-y: auto`, a fixed footer and room for the complete text. Opening a panel stops the global Lenis instance to lock the expedition. Lenis still receives wheel and touch events bubbling from the dialog and, while stopped, calls `preventDefault()` unless a node in the event path has its documented `data-lenis-prevent` marker. The shared dialog body lacked that marker. In a 1280 × 800 Chromium reproduction, its scroll range was 459 px but a 630 px wheel event left `scrollTop` at 0 and the background position unchanged.

The scroll body now has `data-lenis-prevent`; the generic scrollable modal and the nested mobile Field Notes list have the same exclusion. With the panel fully open, the same wheel event moved the Chapter 05 note body to its end in Chromium and WebKit, while `window.scrollY` stayed fixed. No museum padding, margin, font size or line height was changed.

## Field Note imagery

Five lossless PNG crops were made from the supplied `assets/s05-mosasaur-master.png` inside `PRIMAL_Stage6_Working_Assets.zip` (2172 × 724; SHA-256 `230a785e1172999ba7269356933203988e2d30f5808d1d296bd10d27cb6608c6`). Source-pixel rectangles are `x, y, width, height`:

| Field Note      | Rectangle             | Derived image            |
| --------------- | --------------------- | ------------------------ |
| Jaws            | `0, 80, 800, 410`     | `s05-note-jaws.png`      |
| Teeth & Diet    | `0, 230, 650, 333`    | `s05-note-teeth.png`     |
| Flippers        | `620, 205, 1000, 512` | `s05-note-flippers.png`  |
| Tail & Swimming | `1180, 0, 990, 508`   | `s05-note-tail.png`      |
| Breathing       | `160, 20, 1100, 564`  | `s05-note-breathing.png` |

Scale retains the full master image with `object-fit: contain` and no hover zoom; Ancient Ocean retains the marine background. Crops have approximately the panel's aspect ratio and are shown without stretching. The source PNG and existing scene assets remain untouched. Browser checks load all seven images and move through them with Previous and Next in both directions.

## Compare Scale

The earlier simplified ten-metre drawing was replaced with a twelve-metre native SVG profile. It has a detailed head and restrained open jaw, a tapered torso, four differentiated flippers, a long tail and a bilobed tail fin. Layered gold shading, fine texture and contour lines retain the PRIMAL museum palette. The vector is an explanatory anatomical profile, not the perspective artwork's measured outline or a species-level fossil reconstruction.

The animal is 12 metre units wide; the human silhouette is 1.75 metre units high. Both axes use the same SVG metre coordinates, so the displayed length-to-height ratio is `12 / 1.75 = 6.857`. The ruler now reaches 14 m. Desktop and mobile browser measurements agreed with this ratio and showed no horizontal overflow. The Field Note and Compare Scale text explicitly describe 12 m as a representative guide, not an established maximum. They link to the user-supplied Natural History Museum, London page and to a body-length-methods paper. The NHM page could not be independently retrieved in this environment; the 11–12 m and 17–18 m ranges were supplied in the Stage 6.4.1 request.

## Interaction and visual checks

- At a 390 × 568 viewport, actual small wheel deltas and large wheel movements scrolled Field Notes, Compare Scale and Expedition Journal to their last content in all five implemented chapters, in both Chromium and WebKit. The background position stayed fixed; closing each dialog restored its position, and subsequent wheel input moved the expedition again.
- Native touch-drag protocol in Chromium mobile emulation moved the Chapter 05 Field Note body without moving the chapter. Playwright's WebKit backend did not expose an equivalent native touch-drag protocol; WebKit mobile viewport and wheel behavior were checked. No physical phone was tested.
- The seven note images and the new SVG scale were visually inspected at desktop and mobile sizes. The note footer remains fixed while text and sources scroll above it. Compare Scale stayed within 390 × 844 Chromium and WebKit viewports.
- Existing typography, spacing and accepted scene composition remain unchanged.

## Technical verification

- Focused Stage 6.4.1 Playwright: 27 passed, 1 WebKit native-touch-protocol skip.
- Final full Playwright run in Chromium and WebKit: 209 passed, 1 WebKit native-touch-protocol skip. An existing WebKit hover test was stabilized by moving the real pointer to the animated marker's current centre while checking the inspection blend; five isolated repetitions passed before the full green run. The ocean scene and its event handlers were not changed.
- TypeScript, ESLint and Prettier passed. Vitest passed 28/28 tests. Production build passed with its existing warning about a JavaScript chunk above 500 kB. `git diff --check` passed.

This refinement checkpoint preceded final Chapter 05 acceptance. The user accepted it with Stage 6 on 2026-12-09; see `STAGE-6.4-REPORT.md`. No push, deployment or Chapter 06 implementation was performed.
