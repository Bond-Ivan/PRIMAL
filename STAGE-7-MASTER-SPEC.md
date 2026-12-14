# Stage 7 — The King of the Cretaceous

Chapter 06 closes the six-chapter expedition in a volcanic valley. The approved Stage 7 working pack supplies the spatial art, masks, rigs, geometry, and cinematic timing. The chapter uses one continuous scroll progress and three reversible compositions: the valley, the close encounter, and the full-body reveal. Both animal shot changes occur while the foreground rock covers the animal.

## Plan

- [x] Stage 7.0 — Asset Preparation: approved working pack and integrity checks.
- [x] Stage 7.1 — Volcanic Environment & Cinematic Composition: eleven full-resolution planes, depth parallax, registered smoke, grounded animal, contact shadows, three states, covered shot changes, and responsive baseline. Visually accepted by the user.
- [x] Stage 7.2.1 — Interactive Parallax & Spatial Stability Fix: pointer-driven depth travel and terrain-locked midground rocks on the Stage 7.1 baseline. Visually accepted by the user. See `STAGE-7.2.1-REPORT.md`.
- [x] Stage 7.2 — Tyrannosaurus Animation & Living Environment: one WebGL scene renders four prepared meshes, registered blink atlases, smoke, masked lava/crater emission, local heat shimmer, depth-separated ash and embers, and contact shadows. A monotonic chapter clock drives all local motion independently of scroll; reduced motion, viewport gating and static context-loss fallback are integrated. Visually accepted by the user. See `STAGE-7.2-REPORT.md`.
- [x] Stage 7.3 — Cinematic Flow & Museum Experience: eight sourced discoveries, mesh-projected anatomical hotspots, individual Field Note crops, metric Compare Scale, and shared Expedition Journal. Internally verified; user visual acceptance is pending. See `STAGE-7.3-REPORT.md`.
- [x] Stage 7.4 — Final Polish & Acceptance: visual, interaction, lifecycle and regression audit; technical checkpoint complete. User visual acceptance pending. See `STAGE-7.4-REPORT.md`.
- [x] Stage 7.5 — Seamless Inter-Chapter Transitions: five zero-height, individually configured atmospheric bridges join the existing six scenes without changing their scroll controllers. Technical review complete; user visual acceptance pending. See `STAGE-7.5-REPORT.md`.

Stage 7.2 preserves Chapters 01–05 and the Stage 7.1 composition. Flying Leaves remain disabled. Sound is deferred to Stage 10, and deployment to Stage 12.

Stage 7.3 retains the three existing cuts at 0.325 and 0.67 and the Stage 7.2.1 camera factors. Anatomy markers use the current Chapter 06 mesh positions after each WebGL render, then test alpha-masked foreground occlusion. The shared `primal.discovery.v1` registry now includes Chapter 06 without changing prior IDs. The scientific source registry lives beside each note in `src/scenes/dawn/exploration/content.ts`.

The six Stage 7 chapter compositions are accepted in the current Stage 7.5 request; the new inter-chapter transitions await separate user visual acceptance. The Stage 7.4 audit found no new reproducible blocking defect; approved artwork, camera factors and runtime are unchanged. The full Chromium/WebKit regression passed 232 tests with two intentional WebKit skips, alongside 39 Vitest tests, static checks and build. See `STAGE-7.4-REPORT.md` for sampled performance and remaining limits. Stage 7.5 subsequently softened all five inter-chapter seams without altering Chapter 06 or adding a scene. It advances the inter-chapter part of Stage 9; the user has not yet visually accepted the result. Stage 8 is next and has not begun.
