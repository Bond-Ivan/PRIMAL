# Expedition structure migration report

## Recovery point and scope

The user accepted Stage 5 and Chapter 04 on 2026-12-09. The starting local acceptance commit is `c6382b9` (`feat: complete Chapter 04 River of Armor and finalize Stage 5`), retained on `stage-5-river-of-armor`. This migration was made on `chore/six-chapter-expedition` as a separate task between Stages 5 and 6. The user reduced the final expedition from eight logical chapters to six. No Stage 6 or Stage 7 cinematic art, new animal, educational content or audio was implemented.

## Old and current chapter order

| Slot | Superseded eight-chapter plan | Current six-chapter expedition       |
| ---- | ----------------------------- | ------------------------------------ |
| 01   | Dawn of Titans                | Dawn of Titans — accepted            |
| 02   | The Ancient Forest            | The Ancient Forest — accepted        |
| 03   | Masters of the Sky            | Masters of the Sky — accepted        |
| 04   | River of Armor                | River of Armor — accepted            |
| 05   | The Plated World              | Into the Depths — preview            |
| 06   | The Hunt                      | The King of the Cretaceous — preview |
| 07   | Into the Depths               | Removed as a numbered slot           |
| 08   | The Final Encounter           | Removed as a numbered slot           |

The Plated World and The Hunt are out of active runtime scope. The original eight-scene JSON manifest, source graphics, historical reports and Git history remain available. The old finale is conceptually replaced, and Into the Depths now follows River of Armor.

## Runtime migration

- `src/config/scenes.ts` is the ordered source for six active IDs, slugs, titles, transitions and `chapterCount`. It selects original manifest source records 1–4, 7 and 8 without changing the historic JSON. The first four scene components retain their accepted compositions and animation logic; only their chapter denominator is connected to `chapterCount`.
- `ExpeditionPage` mounts exactly six sections. The sidebar, mobile chapter menu, chapter counters and archive read the six-chapter configuration. The active navigation marker follows the viewport midpoint. The final transition has no next scene.
- Overall expedition progress still uses actual document scroll height. The accepted chapters keep their unequal scroll ranges and the Chapter 04 sticky duration. Navigation to a chapter, reverse scroll, direct hashes, reload and the expedition end use the same scroll model.
- Existing hashes for Chapters 01–04 and `#into-the-depths` remain stable. `#the-king-of-the-cretaceous` names the new final preview. Retired `#the-plated-world`, `#the-hunt` and `#the-final-encounter` hashes return to the expedition start rather than an unrelated chapter.
- The `primal.discovery.v1` storage key and accepted Field Note IDs remain unchanged, as does the preferences key. Discovery totals derive from registered educational content; the two previews have no invented discoveries. Legacy explored flags for old placeholder slots do not count as chapters with educational material. Saved accepted notes and preferences survive reload.
- Chapter 05 reuses the old Into the Depths preview in slot 05. Chapter 06 reuses the old final preview shell with the new title and slug. The accepted freshwater descent ends before the separate marine placeholder. The full marine and volcanic concepts are documented in `ROADMAP.md` for Stages 6 and 7.

## Browser acceptance

The local Vite preview was inspected in the browser across the six chapter route. The opening compositions of Chapters 01–04 remained visible with the `06` denominator. The River of Armor sequence continued through the split-level view and Beneath the Surface; the next visible section was Into the Depths, followed by The King of the Cretaceous. Reverse scroll returned from the new placeholder to the accepted underwater frame. The structural E2E suite covers the chapter order, absence of retired sections, archive, mobile navigation, direct/retired hashes, LocalStorage, real document progress, Chapter 04→05 handoff and viewports 1440×900, 1920×1080, 768×1024, 390×844 and 440×956. Earlier scene-specific E2E tests continue to cover animation and interaction behavior.

## Revised delivery plan

Stages 1–5 are complete. Stage 6 is Chapter 05: Into the Depths, with two planned full scenes. Stage 7 is Chapter 06: The King of the Cretaceous, with at most three. Stage 8 covers Archive, Species Details and About; Stage 9 global transitions and motion polish; Stage 10 sound; Stage 11 responsive design, performance and final audit; Stage 12 production deployment. Flying Leaves remains disabled pending Stage 9. The superseded eight-chapter and Stage 1–14 plan is preserved in `ROADMAP.md` as historical scope.

## Technical checks

- TypeScript typecheck: passed.
- ESLint: passed.
- Prettier: passed.
- Vitest/component tests: 24 passed.
- Playwright Chromium and WebKit: 162 passed in the final full run (`--workers=4`). The new structure suite passed in both engines at all five target viewports.
- Production build: passed, with the existing Vite warning for a JavaScript chunk above 500 kB.
- `git diff --check`: passed.

The local Vite process (PID 31774) runs from `/Users/ruabaie/Desktop/primal-before-humanity-stage-3.2` on port 4177 and returned HTTP 200 after the final checks.

## Known limitations

Chapters 05–06 remain structural previews with source-library placeholder imagery and no new discoveries. Archive, Species Details and About remain editorial placeholders for Stage 8. The production bundle still triggers Vite's advisory 500 kB chunk warning; bundle optimization belongs to the Stage 11 audit.

## Changed files

- Project guidance: `README.md`, `ROADMAP.md`, `PROGRESS.md`, `ARCHITECTURE.md`, `STAGE-5-MASTER-SPEC.md`, and this report.
- Registration, routes and UI: `src/config/scenes.ts`, `src/types/scene.ts`, `src/pages/Pages.tsx`, `src/layouts/SiteLayout.tsx`, `src/layouts/SiteLayout.module.scss`, `src/scenes/index.ts`, `src/scenes/ScenePrimitives.tsx`, and `src/scenes/ScenePrimitives.module.scss`.
- Chapter counters and previews: `src/scenes/Scene01DawnOfTitans.tsx`, `Scene02TheAncientForest.tsx`, `Scene03MastersOfTheSky.tsx`, `Scene04RiverOfArmor.tsx`, `Scene05IntoTheDepths.tsx`, and `Scene06TheKingOfTheCretaceous.tsx`; the old runtime components for The Plated World and The Hunt were removed.
- Educational progress: `src/scenes/dawn/exploration/content.ts`, `progress.ts`, and `ExplorationPanels.tsx`.
- Tests: `tests/scenes.test.ts`, `tests/exploration.test.ts`, `tests/e2e/expedition-structure.spec.ts`, `tests/e2e/river-chapter.spec.ts`, and `tests/e2e/river-split.spec.ts`.
