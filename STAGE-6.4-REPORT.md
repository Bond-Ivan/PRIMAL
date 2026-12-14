# Stage 6.4 — Final Audit and Acceptance

## Decision and scope

Stage 6 — Completed and visually accepted. Chapter 05 — Accepted. The user accepted Into the Depths, including the Stage 6.4.1 museum refinement, on 2026-12-09. Chapters 01–05 are now officially accepted: Dawn of Titans, The Ancient Forest, Masters of the Sky, River of Armor and Into the Depths.

The acceptance base was the clean `stage-6-into-the-depths` branch at `4ba7fdf` in `/Users/ruabaie/Desktop/primal-before-humanity-stage-3.2`. The Stage 6 implementation already resides in the 6.1, 6.2, 6.3 and 6.4.1 commits. This checkpoint records acceptance and current documentation; it makes no scene, animation, interface, educational-content or progress-storage changes.

## Final browser audit

- Full Playwright regression in Chromium and WebKit: **209 passed, 1 skipped**. The skip is the WebKit native touch-drag protocol check; Playwright exposes the required native touch protocol only for Chromium. Chromium mobile touch-drag passed, and wheel scrolling in WebKit mobile viewport passed.
- The same running Vite server on port 4177 was checked with 48 focused Chromium/WebKit tests: **47 passed, 1 skipped**. These cover both ocean compositions, responsive layouts, reversibility and chapter handoffs, rig animation and fallbacks, five anatomy markers and the ocean marker, all seven topic-matched Field Notes and Previous/Next, Compare Scale, Journal persistence, and actual nested scrolling in the five accepted chapters.
- A direct 1440 × 900 Chromium inspection of the port 4177 site showed The Ancient Ocean at 12.98% chapter progress and Leviathan at 90.00%. Both current compositions were visually inspected. Leviathan displayed five anatomy markers and an active ocean runtime; the mosasaur rig advanced from frame 54 to frame 75 over 700 ms while the page was stationary.
- Earlier Stage 6.4.1 visual checks covered the seven note images and 12 m / 1.75 m scale on desktop and mobile. The full regression also covers the previous chapters, saved discoveries and six-chapter navigation. No blocking regression was found.

## Technical gate

- TypeScript typecheck, ESLint and Prettier check passed.
- Vitest: **28 passed** across 11 files.
- Production build and `git diff --check` passed.
- The production bundle retains the existing warning for one minified JavaScript chunk above 500 kB; the build succeeds.

## Known limits and next direction

No physical phone was tested, and Playwright cannot perform the native touch-drag check in WebKit. The comprehensive cross-device performance audit remains scheduled for Stage 11. The Natural History Museum page used as a scale source could not be independently retrieved during Stage 6.4.1; the user-supplied size ranges and the linked scientific methods source are documented there.

Next is Stage 7 — Chapter 06: The King of the Cretaceous. The planned Tyrannosaurus finale has a volcanic environment and at most three full scenes, reveals the animal from behind rock, and ends on a grounded full-body view. No full walking animation is planned. Chapter 06 remains a structural preview; no Stage 7 implementation, new branch, push, merge or deployment is part of this acceptance checkpoint.
