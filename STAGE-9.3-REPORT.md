# Stage 9.3 — Global Motion Polish & Acceptance

## Status and source

Internal technical and visual acceptance completed on 2026-12-11 in `/Users/ruabaie/Desktop/primal-before-humanity-stage-3.2`, branch `stage-9-global-motion-polish`, from the Stage 9.2 checkpoint `6bbbbb9`. Final artistic acceptance remains with the user. Stage 10 was not started.

## Motion correction

The work resumed with two uncommitted changes already present in `src/scenes/Scene02TheAncientForest.tsx` and `tests/e2e/forest.spec.ts`; both were preserved. The forest's “SCROLL TO EXPLORE” action formerly landed exactly on each phase boundary, where the opaque panorama cut peaks. It now lands 0.034 of scene progress beyond the boundary, outside the 0.032 cut radius. A browser test advances through all four boundaries and checks the destination phase, near-zero curtain opacity and one panorama. The shared Flying Leaves renderer, chapter rigs, parallax systems, atmospheric bridges and route transition controller did not require source changes.

## Acceptance audit

Reviewed rendered Chromium frames for Chapters 01–06 and the Archive, Dryosaurus Species Details and About heroes at 1440 × 900. The sampled states had no horizontal overflow or page errors. The forest and river compositions, sky weather, ocean depth, volcanic encounter and museum hero treatments retained their intended framing. The new forest action passed in Chromium and WebKit. The five atmospheric bridges passed forward and reverse seam checks, zero-height layout checks, reduced-motion and mobile navigation checks. Browser tests also covered contextual Flying Leaves, density and pause gates, route transitions and history, all nine species pages, Archive filters and About links.

## Verification

- TypeScript typecheck and ESLint passed.
- Vitest: 45 tests passed across 16 files.
- Production build passed. It still prints the pre-existing advisory for the large main JavaScript chunk; broader bundle work belongs to Stage 11.
- Targeted Playwright acceptance: 140 passed in Chromium and WebKit.
- Full Playwright regression: 346 passed, 2 existing intentional WebKit skips, zero failures (11.7 minutes).
- `git diff --check` and formatting were checked before the local checkpoint.

The browser frame review is a sampled visual audit, not a claim of exhaustive pixel acceptance or a universal frame-rate guarantee. Stage 9.1 and 9.2 user visual acceptance is still pending. No push, merge or deployment was performed.
