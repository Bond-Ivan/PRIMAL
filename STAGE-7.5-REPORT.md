# Stage 7.5 — Seamless Inter-Chapter Transitions

## Status and cause

Stage 7.5 is technically implemented on `stage-7-5-seamless-transitions`, branched from the clean Stage 7.4 checkpoint `06d87f6`. The six chapter compositions are accepted in the current request; user visual acceptance of the new transitions is pending. Stage 8 has not begun.

The five hard seams came from independent, adjacent chapter sections: each sticky or pinned viewport clips its own art, the next viewport begins at the exact section boundary, and their opaque backgrounds often have different palettes. The existing ocean and king top shadows softened only one side of their handoffs. The forest-to-sky and ocean-to-volcano contrasts made the cut particularly visible. A 1440 × 900 baseline screenshot at each midpoint showed mean adjacent-row RGB differences of 40.45, 67.33, 57.96, 38.95 and 44.12 across the five seams.

## Architecture

`InterChapterTransition` renders exactly five configured, zero-height siblings between the six existing chapter sections. Each bridge paints above and below its actual boundary, without changing scene offsets, scroll ranges, section height, camera transforms or registered chapters. Three noninteractive CSS layers combine a color-matched atmosphere, a reused texture and local light. A 40 KB deterministic procedural alpha mask varies the feathered edge across the width. There is no transition RAF, listener, ScrollTrigger, new WebGL context or React state update on scroll; the document moves the bridge naturally in both directions. Offscreen bridges have no active animation.

The bridge is above chapter artwork, while the fixed header, chapter navigation and progress remain above the bridge. Museum dialogs and the expanded mobile menu remain above the bridge; the bridge is hidden whenever a museum dialog is open. The ocean chapter's open-dialog stacking level was raised to preserve that ordering. All bridge layers have `pointer-events: none` and `aria-hidden="true"`.

The five configurations use 24–34 svh desktop spans and 22–26 svh mobile spans. Their masks and texture crops cover the full viewport width. Reduced motion keeps the same static atmospheric blend; no independent movement needs disabling. The procedural mask is the only new graphic resource. No generated scene artwork or additional user asset is required.

## Five visual treatments

| Pair                    | Treatment                                                                                                        | Reused resource                |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| 01 → 02, Dawn to Forest | Muted green and warm woodland mist introduces the forest canopy through the valley air.                          | Forest entrance WebP           |
| 02 → 03, Forest to Sky  | Pale canopy haze gives way to irregular gray-blue cloud forms.                                                   | Near cloud WebP                |
| 03 → 04, Sky to River   | Lower, cooler cloud veil settles into humid green river light.                                                   | Mid cloud WebP                 |
| 04 → 05, River to Ocean | Teal water haze and restrained refracted light deepen the existing submerged handoff, without another waterline. | Existing underwater light rays |
| 05 → 06, Ocean to King  | Blue deep-water shadow passes through subdued ash into copper volcanic light; no black frame or red flash.       | Existing cold ash texture      |

The approved six chapter compositions and their animal, water, smoke, parallax, hotspot and museum runtimes are unchanged. Flying Leaves remain disabled.

## Visual and functional verification

Chrome and WebKit at 1440 × 900 and 390 × 844 showed five continuous, full-width handoffs with no empty area or page errors in sampled frames. The forest-to-sky passage was inspected before, at the start, center and end of the atmospheric zone and after it; cloud forms cover the former straight edge through the passage. The other four were inspected at the seam, with browser checks of forward and reverse traversal. A rendered-pixel test measures the actual boundary row in both engines: all five new seams are below 12 mean RGB levels at 1440 px, including after reverse traversal; mobile reduced-motion seams are below 18. Sampled final Chrome midpoint differences were 2.59, 1.26, 1.01, 1.19 and 1.02. These pixel numbers measure the abrupt edge only; they are not a substitute for artistic review.

Targeted Playwright checks also cover exactly five correct chapter pairs, six unchanged registered sections, zero bridge scroll height, both-sided coverage, pointer passthrough, seven viewports from 1920 × 1080 to 390 × 844, no horizontal overflow, and reduced motion. The full regression suite checks navigation, direct/reverse chapter travel, museum actions, persistent journal, modal scrolling and the accepted Chapter 06 camera and spatial anchors.

An early visual pass exposed the Chapter 03 close wing painting over the new cloud veil because its viewport stacking level exceeded the bridge. Raising the bridge above scene art fixed the visible cut. The resulting header/modal ordering was then adjusted: navigation and the mobile menu stay above atmosphere, and ocean dialogs remain above navigation. The initial Dawn and volcanic bridges looked too much like flat bands; the reused forest scene texture, cold ash texture and procedural edge mask made them more spatial and restrained. These implementation defects were corrected before the final checks.

## Performance and limits

At five static seam positions, 1440 × 900 DPR 1, 120 requestAnimationFrame intervals per position, headless Chrome's median frame interval was 16.5–17.0 ms before and 16.4–17.1 ms after. Chrome P95 was 18.6–20.1 ms before and 18.2–20.0 ms after. After implementation WebKit measured 16–17 ms median and 19–21 ms P95; mobile Chrome/WebKit medians were 16–17 ms. These are local frame cadence observations, not GPU time or a device-wide FPS guarantee. The bridges add no canvas or graphics context. The existing large main-bundle build warning remains.

The transition design blends atmosphere across the current chapter art without changing or duplicating the live scene renderers. Some fog and cloud treatment is necessarily visible at the more contrasting boundaries; its final artistic balance awaits the user's visual acceptance. The broader site-wide motion and performance audit remains at Stages 9 and 11. Stage 9's planned inter-chapter atmospheric work is now partly delivered here; its remaining global motion polish and possible Flying Leaves review remain future work.

## Checks and handoff

TypeScript, ESLint, Prettier, 39 Vitest tests, production build and `git diff --check` passed after implementation. The six final targeted Chromium/WebKit transition tests passed, including a real mobile menu click above the forest-to-sky atmosphere. The complete Chromium/WebKit Playwright run passed 236 tests with two intentional WebKit skips (context-loss extension and native touch-drag gate). Vite runs from the Desktop checkout on port 4177. No push, merge or deployment was performed.
