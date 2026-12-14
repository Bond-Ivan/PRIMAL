# Stage 7.4 — Final Polish & Acceptance

## Outcome

Chapter 06 is technically complete and ready for the user's final visual acceptance. This audit found no new reproducible blocking defect, so the accepted scene code, art and camera factors were left intact. Stage 8 has not begun.

The clean starting checkpoint was `1b0755b` on `stage-7-king-of-the-cretaceous` in the active Desktop repository. The Vite process used this same checkout on port 4177. The chapter has exactly three reversible compositions and remains the sixth of six registered chapters. Flying Leaves remain disabled.

## Visual and spatial audit

Chrome and WebKit WebGL frames were inspected for valley, close encounter and full-body finale at 1440 × 900 and 390 × 844. The accepted volcanic palette, readable lava, registered smoke plume, continuous terrain, layered foreground and detailed animal remain intact. The close-up exposes the eye, teeth and skin; the full-body shot retains contact with the ground. No black band, exposed texture edge, doubled animal, obvious cut or horizontal overflow was seen in these sampled frames. The 390 px finale retains its three museum actions and three visible touch markers.

Browser interaction checks covered fixed-scroll pointer extremes in each phase, front-to-back parallax separation, terrain-locked midground, smoke-to-vent registration, feet-to-shadow registration, pointer reset, and covered switches at progress 0.325 and 0.67. Rendered-pixel tests compare both sides of each covered cut. The existing scene tests also verify autonomous rendering at fixed scroll, reduced motion, seven requested viewport sizes (1920 × 1080 through 390 × 844), and the one-animal invariant.

The three-scene flow, educational panel timing, clickable markers, eight distinct Field Note crops, Next/Previous, the 12 m versus 1.75 m Compare Scale, modal inner scrolling, preserved background position and journal persistence were exercised in both engines. Chapter 06 uses Field Note image zoom for inspection; it does not mount the forest's static-panorama Discovery Lens over the deforming animal.

## Findings and changes

No Stage 7.4 source defect was reproduced; no source fix was made. A brief `data-king-renderer="static"` state after leaving the chapter proved to be the designed offscreen teardown: the scene removes its canvas and restores WebGL on re-entry. Chrome and WebKit restored after approximately 0.25–0.31 s in the checked cycles, without page errors. This was not changed.

Only the master specification, this report, progress log and roadmap were updated. Earlier stage reports remain historical records.

## Performance and lifecycle

Headless Chrome and WebKit, 1440 × 900, DPR 1, WebGL, approximately 3.2 s at fixed scroll per phase:

| Engine | Phase     | Mean FPS | P95 frame interval | Median CPU render submission | Draw calls |
| ------ | --------- | -------: | -----------------: | ---------------------------: | ---------: |
| Chrome | Valley    |     60.0 |            16.8 ms |                      0.30 ms |         13 |
| Chrome | Encounter |     59.3 |            16.8 ms |                      0.40 ms |         14 |
| Chrome | Finale    |     60.0 |            16.7 ms |                      0.70 ms |         22 |
| WebKit | Valley    |     59.6 |            18.0 ms |                     0.00 ms* |         13 |
| WebKit | Encounter |     59.0 |            18.0 ms |                     0.00 ms* |         14 |
| WebKit | Finale    |     59.2 |            18.0 ms |                     0.00 ms* |         22 |

*WebKit's timer rounded this CPU measurement to zero. CPU submission is not GPU frame time. The backing buffer was 1440 × 900; these are local headless measurements, not a device-wide guarantee.

At fixed final scroll, both engines rendered about 1200 frames in 20 s, at a reported 60.0 mean FPS, with one Chapter 06 canvas and no page errors. Opening Compare Scale preserved the single canvas and WebGL rendering. When fully offscreen, the canvas count fell to zero; each of four complete subsequent re-entries created one canvas and restored WebGL in roughly 0.25–0.28 s. The first attempt immediately after modal close was affected by the dialog's asynchronous scroll restoration and was not counted as a complete offscreen cycle. Chrome's `WEBGL_lose_context` test confirmed static fallback and recovery; WebKit does not guarantee that extension. Source review confirmed cleanup of RAF, observers, listeners and renderer resources on unmount, while these browser observations do not independently prove absence of every long-term GPU or memory leak.

## Verification and remaining limits

TypeScript, ESLint, Prettier, 39 Vitest tests, production build and `git diff --check` passed. Playwright Chromium and WebKit: 232 passed, two intentional WebKit skips (context-loss extension and native touch-drag gate). The build retains its pre-existing main-chunk size warning.

The full browser suite traversed and exercised Chapters 01–05, their navigation, responsive views, motion gates, Field Notes, comparisons, journal, shared dialogs, and the Chapter 05/06 handoff. No regression was found. The global responsive and performance pass remains scheduled for Stage 11. Scientific illustration and cinematic composition still require the user's final visual acceptance.

Vite remains available at `http://127.0.0.1:4177/#the-king-of-the-cretaceous` from the active Desktop checkout. No push, merge or deployment was performed.
