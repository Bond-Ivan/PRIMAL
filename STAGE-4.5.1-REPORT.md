# Stage 4.5.1 — Hotspot & Exploration Interface Refinement

Status: **Implemented and internally verified** on `stage-4-masters-of-the-sky`. Chapter 03 user acceptance and Stage 4.6 remain open. No push or deployment.

## Cause and inspection range

The projection discarded every marker after 77% chapter progress. React admitted exploration only during title phases 3–4, and CSS removed the right-hand action card at phase 5 (85%). The actual wing pass starts later, at 87%, so the large animal lost its controls before the cinematic obstruction.

`skyInspectionAvailability` now uses the rendered flight sample: inspection starts when scale reaches 0.4 and remains available through the large close view and early _Wings Across the Sky_. It fades as `wingPass` rises from 0.005 to 0.06, approximately 87.5–89% scroll progress, before the stronger wing cover. Markers and actions leave pointer and keyboard interaction as the fade begins and recover on reverse scroll. Per-marker viewport, copy and foreground-rock occlusion checks remain independent; an off-screen anatomical part does not hide other points. The wing marker still samples the live mesh triangle and barycentric deformation. Opening a note still holds the existing flight and camera clocks and restores scroll position on close.

## Anatomy and spacing

The old crest `(1185,555)` and beak `(1534,780)` anchors hit transparent pixels in the source body texture. They now use registered canvas positions `(1181,590)` and `(1531,785)`, corresponding to opaque source pixels `(1181,70)` and `(1531,265)` after the **existing single** 520px vertical registration. The torso `(1090,920)` and wing `(1750,830)` anchors remain unchanged. The wing follows GLIDE, UP, DOWN and intermediate mesh poses.

On narrow screens the beak and wing controls can approach within 54px. Only then, the beak **button** moves 40px upward; a short gold line points to the unchanged beak anchor. The wing button stays exactly on its projected mesh point. Buttons retain fixed screen size, focus states and touch targets. All five discoveries remain accessible from the mobile list and journal, including Wingspan & Scale without an extra animal marker.

## Museum panel and responsive layout

Chapter 03 now uses the existing `ExplorationActions` component from Chapter 01 with a wide variant aligned to Chapter 02's left and bottom grid. Its heading, three actions and `0 / 5 discoveries` occupy a broad lower area without the former right-hand rectangular widget. The mobile variant uses the same row with a compact disclosure for the five notes, safe-area spacing and no horizontal overflow. The first two chapters retain their existing appearance. Field Notes, Compare Scale, Expedition Journal, persisted progress, focus return and Motion off / Quality light paths are unchanged.

## Verification

Two internal diagnostic frames, 1440×900 and 390×844, were reviewed as JPEG previews no wider than 800px; both show four markers and the lower panel at about 85% progress, with no horizontal overflow. Browser tests additionally cover the nine requested desktop, tablet and mobile sizes. These are browser viewports, not physical devices. No demonstration video or screenshot set was added to the repository.

TypeScript, ESLint, Prettier, Vitest (7 files / 20 tests), production build and `git diff --check` passed. Focused Playwright Chapter 03 checks passed 10/10 in Chromium and WebKit. The final complete Playwright run passed **92/92** across Chromium and WebKit. Its first run exposed an existing image-load timing assertion, now awaited explicitly; a second run exposed a test click waiting for the continuously animated wing marker to become still, now clicked at its current screen coordinate. Neither required changing the flight animation.

## Scope and files

Implementation: `src/scenes/Scene03MastersOfTheSky.tsx`, `src/scenes/dawn/exploration/{ExplorationActions.tsx,Exploration.module.scss}`, `src/scenes/sky/{skyFlight.ts,useSkyAnimation.ts,skyHotspotProjection.ts,SkyEnvironment.module.scss}`. Tests: `tests/skyExploration.test.ts`, `tests/e2e/{sky-exploration.spec.ts,sky.spec.ts}`. Documentation: this report, `PROGRESS.md`, `ROADMAP.md`.

The remaining close-wing visual transition and Chapter 03 user acceptance belong to Stage 4.6. The original animal art, rig, flight route, environment and earlier chapters were not redesigned.
