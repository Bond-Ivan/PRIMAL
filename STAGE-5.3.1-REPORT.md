# Stage 5.3.1 — Cinematic Flow & Crocodilian Scale Refinement

**Status:** implemented and internally reviewed on `stage-5-river-of-armor` on 2026-12-08. Chapter 04 still awaits visual acceptance. Stage 5.4 has not started.

## Starting state and cause

Stage 5.3 had two sibling full-height sections: `#river-of-armor` at 340svh desktop / 320svh phone and `#river-crocodilian` at 320svh desktop / 300svh phone. Each owned a sticky viewport, local scroll progress and duplicate chapter copy/rail. The Triceratops reveal had essentially finished well before the first section ended, so the remaining section travel held nearly the same composition. Ordinary document flow then exposed the next full-screen river section from below, creating a horizontal page boundary. There was no duplicate global navigation registration; `src/config/scenes.ts` already contained one Chapter 04. The defect was the two independent scroll ranges and stacked scene geometry, not a failing GSAP pin or Lenis offset.

The surface PNG was displayed at `max(100%, 177.68svh)` and received another 1.05–1.18 world camera scale. At 1440×900 its 1234/1672 alpha-width fraction projected to roughly 86% of the viewport before approach; the full image frame was larger than the viewport. The mask exposed two wide-spaced eye islands before the middle of the head, making them appear detached. Source art and the accepted jaws image were not altered.

## Unified Chapter 04

`Scene04RiverOfArmor` is now the sole top-level `section` and owns the 480svh desktop / 460svh phone story. `CrocodilianEpisode` is an absolute internal composition in the same sticky viewport. One `chapterScrollProgress` drives the original river sampler, the crocodilian sampler, title, transition and legacy `#river-crocodilian` jump. There is one chapter counter, one active navigation item and one chapter heading. The 01–08 chapter registry is unchanged.

Local ranges: the river sampler receives chapter 0–56%; the crocodilian sampler starts at 52% and spans 44%; the diagonal river-composition handoff runs 42–54%. Within the crocodilian span, empty water is 0–16%, eyes 16–34%, emerged predator 34–68%, approach 68–82%, and the open-jaws shot 82–100%. Both compositions remain in the same viewport during the handoff; a soft directional mask and restrained opposite pan replace the former vertical boundary. The river water clock is shared with the second episode, so autonomous flow does not reverse with scroll.

At 900px viewport height, the old two sections occupied 5940px of layout and 4140px of sticky travel; the new single section occupies 4320px and 3420px of sticky travel. That removes 1620px from document layout and 720px from pinned travel, while moving the next episode into the same chapter instead of appending a second screen. At 844px phone height, old sections occupied about 5233px and the new section about 3882px. Chapter 04 itself uses no ScrollTrigger instance or generated pin spacer: its single CSS sticky viewport runs over the section's 0–100% local progress. Lenis/native scroll remain provided by the existing shared ScrollRuntime.

## Animal and water contact

The surface frame is now `min(100%, 112svh)` on desktop, `min(100%, 62svh)` on tablet and `min(100%, 54svh)` on phone. At 1440×900, its alpha-width fraction projects to roughly 54% of the viewport at first full emergence and about 61% at maximum approach. The jaws frame keeps its previous expressive near-camera scale. A small mobile lift adjustment preserves the visible eye bridge and water contact on narrow screens.

The early mask now exposes a central head bridge alongside the original two eye regions; the matching shader visibility mask uses the same bridge strength for reflection. The full-head alpha rises soon after, while the source image still lifts under a fixed waterline instead of fading over the background. Reflection depth is capped to 125px for the smaller surface view and retains 190px for jaws. Contact ripple radii follow the live surface image rectangle; jaws retain their old scale. River and crocodilian water stay in their registered scene coordinate systems. Existing Triceratops plates, water masks, reflection motion, foreground parallax and atmosphere were not changed.

## Browser review and verification

Reduced JPEGs (at most 800px wide) were inspected at 1440×900 through the handoff, first eyes, full head and open jaws, and at 390×844 and 320×568 for the connected-eye and emerged-head views. The 50% frame shows a continuous river with no horizontal seam; both eyes and their connecting head remain readable. The 72% desktop frame leaves river, banks and forest around the animal. The 93% frame retains the accepted large open-jaws composition. Mobile screenshots show no horizontal overflow. These are headless browser checks, not tests on physical devices.

TypeScript, ESLint, Prettier, Vitest (24/24), production build and `git diff --check` pass. The complete Chromium/WebKit Playwright run passed **134/134** with two workers, including the unified chapter scenario at all ten requested viewport sizes. A faster seven-worker run passed 132/134: one old river test observed a lazy image before mounting, and one unrelated forest marker check briefly saw a shifted WebKit position. Both exact tests passed **4/4** on a focused two-worker rerun without changing their assertions. The build retains its non-failing 611.21 kB shared-chunk size advisory.

## Files

Changed: `src/scenes/Scene04RiverOfArmor.tsx`, `src/scenes/river/CrocodilianEpisode.tsx`, `src/scenes/river/Crocodilian.module.scss`, `src/scenes/river/River.module.scss`, `src/scenes/river/crocodilianMotion.ts`, `src/scenes/river/riverWaterRuntime.ts`, `tests/crocodilianMotion.test.ts`, `tests/e2e/crocodilian.spec.ts`, `tests/e2e/river-water.spec.ts`, `tests/e2e/river.spec.ts`. Added: `src/scenes/river/riverChapterTimeline.ts`, `tests/e2e/river-chapter.spec.ts`. Documentation: `STAGE-5.3.1-REPORT.md`, `STAGE-5-MASTER-SPEC.md`, `PROGRESS.md`, `ROADMAP.md`, `ARCHITECTURE.md` and `ANIMATION-ARCHITECTURE.md`.

No new art, split-level scene, educational panels, audio, deployment or push are part of this stage.
