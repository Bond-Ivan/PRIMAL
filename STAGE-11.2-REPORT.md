# Stage 11.2 — Performance Optimization & Final Acceptance

**Status:** Internal technical acceptance complete. Branch: `stage-11-responsive-performance`. Stage 12 has not started.

## Measured result

The same production preview, headless Chrome script (`scripts/measure-performance.mjs`) sampled 1440 × 900 desktop and 390 × 844 mobile at Chapters 01, 03, 05 and 06. Transfer sizes use browser Resource Timing; frame samples use 90 consecutive `requestAnimationFrame` intervals at each chapter. Build sizes use `du -sk dist`.

| Measure                                        |         Before |                After |
| ---------------------------------------------- | -------------: | -------------------: |
| Production `dist`                              |    221,672 KiB |  205,536 KiB (−7.3%) |
| Main JavaScript file                           |    1,263,065 B |   284,700 B (−77.5%) |
| Graphics in `dist`                             |  204,019,012 B |        187,508,260 B |
| First screen transfer, desktop                 |    7,592,825 B | 5,702,073 B (−24.9%) |
| First screen transfer, mobile                  |    7,592,525 B | 5,701,773 B (−24.9%) |
| Chapter 06 JS heap after GC, desktop / mobile  |   8.1 / 9.2 MB |         9.0 / 8.9 MB |
| Chapter 06 p95 frame, desktop / mobile         | 16.7 / 16.7 ms |       16.8 / 16.7 ms |
| Frames over 33 ms in sampled Chapter 06 frames |          0 / 0 |                0 / 0 |

Heap and frame samples are synthetic headless measurements, sensitive to timing and hardware; they establish comparable behavior, not device-wide memory or GPU limits. No reliable memory or frame-time gain is claimed. The generated artifact still contains 187.5 MB of imagery because runtime fallbacks and accepted art are preserved.

## Changes

- Split Expedition, Archive, Species Details and About into route chunks while keeping the layout, AudioRuntime and page transition mounted. The default English dictionary stays in the entry; RU and zh-Hans load when selected or restored before first render.
- Separated stable React and GSAP dependencies into cacheable chunks. The main file now remains below Vite's 500 kB warning threshold.
- Delayed Forest image URLs and five bridge textures until their sections approach the viewport. Forest images load eagerly once near, preserving rapid forward/reverse phases and transition quality.
- Recalculated Lenis bounds before direct chapter-hash navigation after lazy route mount. Browser tests wait for the route on navigation/reload, and the visual rock test excludes the fixed header from the world capture without changing its pixel threshold.
- Omitted unused reference boards and their archival preview from the generated production copy only. Originals remain in `public` and Git.

## Verification

- TypeScript, ESLint, Prettier, 58 Vitest tests, translation completeness (826 strings, three languages, seven sections), production build and `git diff --check` pass.
- Final full Playwright run on the Vite dev server: **378 passed, 2 existing WebKit skips, 0 failed** across Chromium and WebKit. The suite requires dev-only Rig Lab and source TS imports; production preview was checked separately for routes, persisted zh-Hans, Forest loading and Chapters 05/06 on desktop/mobile.
- The first full run failed 85 browser checks and two unit checks after route splitting. A later full run against production preview passed 352 browser checks with 26 failures, mostly because the suite uses dev-only hooks, plus confirmed scroll/readiness and Forest phase defects. Those defects were fixed and the failed cases were repeated separately before the clean final dev-server run; these repeats are not counted as the original full run.

## Remaining limits

A real-device profiling pass would be needed to characterize sustained GPU memory, thermal throttling and frame pacing. The historical raw art and fallback images remain large by design; no accepted graphics or audio were degraded. User artistic/listening acceptance from earlier stages remains a separate decision. No push, merge or deployment was performed.
