# Stage 4.5 — Interactive Museum Experience

Status: implemented and internally verified on `stage-4-masters-of-the-sky`. Chapter 03 awaits final user acceptance in Stage 4.6. No original art or preceding chapters were redesigned.

## Educational content and identification

The supplied main animal remains an **artistic pterosaur reconstruction resembling Pteranodon**, not a confidently identified species. Pterosaurs are flying reptiles, not dinosaurs. Five stable discovery IDs, each with an explicit chapter number, share the existing `FieldNoteContent` and `primal.discovery.v1` progress store:

| ID                  | Field Note                | Access                                    |
| ------------------- | ------------------------- | ----------------------------------------- |
| `s03-cranial-crest` | A crest above the sky     | crest marker / mobile list                |
| `s03-wing-anatomy`  | A wing held by one finger | deforming right-wing marker / mobile list |
| `s03-flight`        | Masters of the air        | torso marker / mobile list                |
| `s03-diet`          | Life above the sea        | beak marker / mobile list                 |
| `s03-wingspan`      | A wide reach              | Compare Scale / mobile list / journal     |

Source checked directly: University of California Museum of Paleontology, [Pterosauria](https://ucmp.berkeley.edu/diapsids/pterosauria.html), institution page without a visible publication year, accessed 2026-12-07. Its text identifies the extended fourth digit, membrane fibres, powered flight, a crested Pteranodon head, fish feeding interpretation and the display composite's approximate 22-foot span. The page identifies that display as a composite `Pteranodon ingens`, made from several fossils; the site's pictured animal is **not** asserted to be that specimen. The 22-foot display value is rounded to approximately 6.7 m. Crest function is described as uncertain; no mass, flight speed, exact hunting method or biomechanical values are invented. American Museum of Natural History and Smithsonian pages could not be verified from this environment (HTTP 403 / search tool HTTP 302), so they were not cited as checked sources.

## Spatial integration

Four anatomically placed markers are defined in `skyHotspotProjection.ts` on the 2172×1764 registered canvas: crest `(1185,555)`, right wing `(1750,830)`, torso `(1090,920)` and beak `(1534,780)`. The original 724px texture's +520px offset was already applied in Stage 4.3 and is not added again. Each zero-size anchor is a child of `pterosaurMotion`, so its `getBoundingClientRect()` includes world position, scroll route, camera, pointer, idle, depth scale, body roll and bob. The corresponding visible button remains a 48px viewport target. No marker has its own RAF or React update per frame. Projection stops outside the observation window and while a panel is open.

The wing anchor is evaluated in the canonical right GLIDE texture. Its grid cell, triangle and barycentric weights select the same live `wingVertices()` positions as the WebGL mesh. Browser and unit checks cover UP, GLIDE, DOWN and intermediate deflection values. Marker visibility is restricted to 43–77% chapter progress; buttons disappear outside the safe viewport area, under title/header/footer or during the wing passage. Foreground rock alpha masks are checked with short occlusion hysteresis. Partially transparent clouds remain visible atmosphere, so their low-opacity edges do not flash markers. The fixed separate Compare Scale action avoids a fifth mark crowded around the body.

## Inspection and museum

Hover/focus or opening a panel engages inspection. The flight and idle camera clocks hold their current values while weather keeps running; pointer camera response also holds. This avoids a route reset or camera drift; wing deflection and bob ease toward a glide. On close, the clock resumes from its held value and the rig smoothly returns to ordinary wingbeats. Lightning triggers pause while the panel is open. The five scroll-directed cinematic beats, distant animals, rain, waterfall Canvas and camera depth remain. The shared dialog retains Escape, focus trapping, focus return, scroll pause and panel transitions.

`SkyScaleComparison` uses a 0–8 metre SVG coordinate system: an approximately 6.7 m horizontal Pteranodon composite span and a clearly stated 1.75 m vertical human reference, both in the same units. Its wing silhouette is explicitly schematic. Opening Compare Scale records the fifth discovery once. The shared journal lists all three chapters, allows reopening notes and persists discoveries across reloads; old version-1 saves are filtered against the expanded ID list without migration or reset. On mobile, a compact panel exposes Field Notes, Compare Scale, Journal and a native disclosure listing five touch buttons. Motion off, reduced motion and Light quality keep educational materials accessible.

## Review and tests

Visual inspection used individual JPEGs no wider than 800px at 1440×900 desktop, 768×1024 tablet and 390×844 mobile. The compact mobile disclosure was revised after the first frame covered the pterosaur; the current frame leaves it in view. Browser geometry checks at 320×568, 390×844, 402×874, 440×956, 768×1024, 1024×768, 1440×900, 1920×1080, 2560×1440 and 3840×2160 found no horizontal overflow or page errors. Browser emulation is not a physical phone test. No demonstration video or mass screenshot set was made.

Technical results: TypeScript, ESLint, Prettier, 7 Vitest files / 19 tests, production build and `git diff --check` passed. The complete Playwright suite passed 90/90 in Chromium and WebKit with one worker; four focused Stage 4.5 scenarios passed again after final inspection and chapter-metadata refinements, including all five mobile discoveries and final-phase marker hiding. Existing jsdom Canvas warnings and the Vite entry-chunk size advisory are nonfailing.

## Known limits and Stage 4.6

The illustration cannot be identified as a precise species or measured as an individual. The university display span is an approximate reference, not this artwork's dimensions. Dense cloud compositing and close-wing timing remain part of the Stage 4.6 visual acceptance. Stage 4.6 must inspect possible early double-wing overlap, transition trajectory and full cover duration, natural reveal of Chapter 04, reverse scroll, desktop/mobile composition and final accessibility/performance. Do not mark Chapter 03 accepted until that review.

Changed implementation: `src/scenes/Scene03MastersOfTheSky.tsx`, `src/scenes/sky/{SkyHotspots,SkyScaleComparison,skyHotspotProjection,PterosaurRig,SkyEnvironment.module,pterosaurRigRuntime,useSkyAnimation}`, `src/scenes/dawn/exploration/{content,assets,InteractiveIllustration,ExplorationPanels}`, `tests/{skyExploration.test.ts,e2e/sky-exploration.spec.ts}`. Documentation: this report, `STAGE-4-MASTER-SPEC.md`, `PROGRESS.md`, `ROADMAP.md`, `ARCHITECTURE.md`, `ANIMATION-ARCHITECTURE.md`. No push or deployment.
