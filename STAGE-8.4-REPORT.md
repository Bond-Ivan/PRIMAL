# Stage 8.4 — Final Polish & Acceptance

## Scope and actual inventory

The active checkout is `/Users/ruabaie/Desktop/primal-before-humanity-stage-3.2` on `stage-8-archive-species-about`. Stage 8 contains **nine** typed registry entries, **nine** individual `/archive/:slug` pages and **43** existing Field Notes across the six expedition chapters. Archive and About are separate routes. The five Stage 7.5 atmospheric bridges remain between the six chapters; Flying Leaves remains disabled.

The audit covered the Archive collection and controls, each species hero and its scientific profile, geological guide, anatomy plate, Field Notes, scale panel, habitat, gallery, sources and onward links, plus the About manifesto, six worlds, educational and science sections, interactive scene study, project disclosure and final actions. Shared navigation, footer, journal storage, reduced motion, modal scrolling, route history and expedition return were checked through browser interactions and existing tests.

## Verified defect and correction

At 390 × 844, several species heroes clipped a head or tail because the shared mobile animal frame extended 18% beyond both viewport sides. The Ornitholestes variant extended even farther. At 1440 × 900, the default frame also clipped the sauropod head; the ocean variant placed the mosasaur tail against the right edge. The source artwork itself contains the complete animals. The frame in `Species.module.scss` now stays inside the mobile viewport with side margins, and the desktop default/ocean frames keep their right edge within the viewport. The same existing art remains in use. Before/after browser captures confirm restored silhouettes without horizontal overflow.

The registry test previously checked primary artwork but not gallery and habitat files or the exhibit anatomy configuration. It now checks every exhibit artwork path, verifies each anatomy marker points to an existing Field Note assigned to that animal, and checks source labels and HTTPS URL syntax. No additional animal, scientific claim, source or graphic asset was introduced.

A long WebKit regression run also exposed one Compare Scale dialog that remained mounted after Close. `MuseumDialog` previously relied solely on GSAP's closing timeline completion to release the panel. It now retains that animated completion and adds a 1.2-second guarded fallback if the ticker stalls. The shared modal's scroll release and focus return still run through the same `onClosed` path. Ten isolated repeats of the original Chapter 06 responsive scale test passed before the change; the affected WebKit scale, ocean and species-note scenarios passed after it, and the final full run passed the scale test on its first attempt. An unrelated ocean readiness assertion had used Playwright's five-second default while waiting for existing scene artwork; its wait was raised to 15 seconds without removing the readiness assertion.

## Scientific and functional audit

The nine stable IDs and slugs are unique. Chapter and discovery references resolve, and the Archive, detail pages and journal use the same registry and existing Field Note records. Genus/species names are italicized; broader clades retain broader labels. The geological guide explicitly says it is schematic, with a numerical range only where sourced. The comparison panels distinguish representative graphics from the pictured animal; Glyptops makes no unsupported numerical size claim. About labels artistic reconstruction, AI-assisted image work and the independent nature of the project without implying scientific endorsement. Source URLs are inherited from Field Notes and pass local syntax checks; external publication pages were not fetched for this audit.

Archive search and three filters, empty state, result counts, reset, filtered return and browser history pass browser tests. All nine detail routes and the unknown-slug 404 pass. Field Note opening saves the existing discovery ID once; repeat opening does not duplicate it. Previous/next notes, internal modal scrolling, focus restoration and dense phone markers pass. About's six chapter links, source anchor, composite/layered scene controls, Archive and Expedition actions pass.

Paired Chrome Hero captures at opposite pointer positions show the forest environment shifting while the animal stays registered on the ground. Reduced motion disables that optional shift. The seven-viewport expedition checks preserve exactly six chapter sections and five atmospheric transitions; no museum route is inserted into the chapter sequence.

## Visual, responsive and performance observations

Local headless Chrome captures were inspected at 1440 × 900 and 390 × 844 for Archive, all nine heroes and About, before and after the Hero framing correction. A second pass scrolled every image into view across all 22 route/viewport visits: **218 image elements decoded, zero broken**, with HTTP 200, no page errors and no horizontal overflow. Archive collection, a species anatomy plate and About's scene study were also inspected at both sizes. The existing responsive browser tests cover all seven requested viewport sizes: 1920 × 1080, 1600 × 900, 1440 × 900, 1280 × 720, 1024 × 768, 768 × 1024 and 390 × 844. Phone sizes were browser emulation, not physical-device testing.

In the second local headless Chrome pass, navigation `DOMContentLoaded` ranged from **30–131 ms** across 22 route/viewport visits (warm browser cache after the first visit). This is dev-server navigation timing, not production or field performance. The earlier screenshot walk took **409–733 ms per page**, including a deliberate 250 ms settle, footer scroll and capture. The production build keeps its pre-existing large main-entry warning (877.51 kB minified, 259.14 kB gzip). Broad bundle and device performance work remains in Stage 11; no FPS claim is made.

## Checks and remaining boundary

- TypeScript, ESLint, Prettier, **43 Vitest tests**, production build and `git diff --check` passed after the code changes.
- Browser regression checks cover the six chapter sections, five transition nodes, scene cleanup on Archive navigation, chapter hash returns, journal, museum panels, responsive layouts and reduced motion. The full expedition suite is the final gate.
- User artistic acceptance of Stage 8 and the Stage 7.5 bridges remains pending. Stage 9 has not started. No push, merge or deployment is part of this checkpoint.

Two full sequential browser runs each reached **297 passes and two intentional WebKit skips**, with one different intermittent failure: first ocean scene readiness at five seconds, then Chapter 06 Compare Scale dialog closure. The ocean test passed alone in 3.5 seconds; the Chapter 06 scale scenario passed ten isolated WebKit repeats. After the targeted corrections, the affected WebKit scenarios passed together. A subsequent full run found one unrelated transient Chapter 04 ripple registration assertion at 180 ms after pointer movement; the same Chromium test passed five isolated repeats. No sustained visual offset was reproduced.

The final full Chromium/WebKit command used one worker and one permitted retry while retaining every assertion. It exited successfully with **297 immediate passes, one recovered flaky WebKit forest-phase test and two existing intentional WebKit skips**. The recovered test passed on retry. No Stage 8 test needed a retry. This timing-sensitive forest test remains a nonblocking harness limitation for future motion/performance work; the final result is reported with its retry, not as a clean first-attempt run.

Stage 8 is technically complete and ready for the user's final visual acceptance. User artistic acceptance remains open. No push, merge, deployment or Stage 9 work was performed.
