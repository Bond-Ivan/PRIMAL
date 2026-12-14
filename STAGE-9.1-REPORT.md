# Stage 9.1 — Global Cinematic Transitions

## Status

Technical implementation and internal visual review complete on branch `stage-9-global-motion-polish`, starting from Stage 8.4 checkpoint `17f7174`. User visual acceptance remains pending. Stage 9.2 has not started.

## What changed

- Added one route transition controller in the shared layout. It coordinates outgoing, route mount, layout measurement, incoming and cancellation while retaining React Router and the existing ScrollRuntime.
- Added route-aware atmospheric treatments for Expedition → Archive, Archive → Species, Species → Archive, Species → Species, Museum → Expedition and the About links. The destination artwork/environment starts preloading on request; failure never blocks navigation.
- Restored Archive query and scroll, browser Back/Forward and exact chapter-hash positioning. Lenis now resizes before restoring a position on a differently sized route.
- Preserved the six expedition chapters, five Stage 7.5 bridges, existing animal motion, museum pages, Field Notes, modal geometry and disabled Flying Leaves.

Shared-element morphing was not applied: the archive cards and individual Hero images vary in proportions and crop. The selected card remains visible through the outgoing atmosphere, followed by the exhibit Hero reveal without stretching the animal.

## Internal visual and functional review

Inspected intermediate rendered Chromium frames at 1440 × 900 for all nine requested directions: Expedition → Archive, Archive → Species, Species → Archive, Species → Species, Species → matching chapter, Expedition → About, Archive → About, About → Archive and About → Expedition. No white or empty frame was seen. The first overly dark mask was reduced after review. On exit from the expedition, no Canvas remained on the museum routes. Verified seven viewports from 1920 × 1080 to 390 × 844 in Chromium and WebKit. No horizontal overflow was found in the tested transitions.

The first chapter-hash test exposed a genuine fault: Lenis retained the short museum document's scroll limit while six pinned chapters mounted, stopping Chapter 06 far above its intended position. Resizing Lenis before restoration fixed all six chapter targets in both browser engines. The Archive scroll test was aligned with the card's actual click position after browser auto-scroll. Browser Back cleans an open museum dialog and restores page scroll.

## Performance and tests

Headless Chromium, 1440 × 900, six alternating Archive/About navigations with 800 ms requestAnimationFrame windows: reduced-motion reference 294 frames, median 16.7 ms, p95 16.7 ms, no intervals above 50 ms; full transition 293 frames, median 16.7 ms, p95 16.8 ms, no intervals above 50 ms. These are local headless measurements, not a universal 60 FPS claim. There is no extra WebGL context, persistent overlay or second mounted route.

Final gates: TypeScript typecheck, ESLint, Prettier, 43 Vitest tests, production build and `git diff --check` passed. Full Playwright Chromium and WebKit regression: 338 passed, two existing intentional WebKit skips, zero failures (10.5 minutes). The new transition tests cover lifecycle, cancellation, browser history, Archive state, all six chapter hashes, reduced motion, resize, failed resource, Canvas release, modal cleanup and seven viewports. A dedicated Chapter 06 intermediate frame at 300 ms showed the correct chapter, populated artwork and exact pinned scroll position. The dev server is the Desktop repository on port 4177. No push, merge or deployment was performed.

## Limits

Final artistic acceptance belongs to the user. Stage 9.2 Flying Leaves and Stage 9.3 broader polish remain separate work.
