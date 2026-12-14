# Stage 7.2 — Tyrannosaurus Animation & Living Environment

## Status and baseline

Implemented on `stage-7-king-of-the-cretaceous` from Stage 7.2.1 checkpoint `a173750`. The Stage 7.1 camera factors, terrain registration, eleven-layer order, three cinematic states and covered cuts at 0.325 and 0.67 remain intact. Stage 7.3 has not started. Chapters 01–05 and the disabled Flying Leaves System remain unchanged. Internal technical and visual checks are complete; user visual acceptance is pending.

The supplied ZIP could not be opened in this environment (`Operation not permitted`). The approved working PNGs, masks, rig modules/configurations and layout already preserved in `assets/scene-06/` were used. The ZIP-only `START-HERE.md`, detailed step documents, `living-scene.mjs`, `smoke-renderer.mjs` and browser prototype were unavailable for direct review. Their supplied parameters and registered assets were checked against the Stage 7.2 brief and the preserved smoke config.

## Rendering and motion

`src/scenes/king/kingRenderer.ts` uses **one WebGL 1 context** and one full-viewport canvas for all eleven scene planes in the approved order. It draws the existing full-resolution optimized textures with the source-aligned masks. Static DOM images and SVG shadows remain as a no-WebGL/context-loss fallback and become transparent only after GPU initialization succeeds. There is no CPU raster readback or second animal/plant image behind a deformed mesh. Text and navigation remain DOM elements above the canvas.

The approved `trex-rig.mjs`, `fern-rig.mjs` and `tree-rig.mjs` provide the indexed meshes. Static UV/index buffers are uploaded once; only position buffers are updated each frame. Full-body Tyrannosaurus breathing, restrained head/neck and tail motion keep five source foot anchors fixed. The close-up uses its own protected head and breath weights. Both views share one clock and sample their 13-tile blink atlas in source UV before deformation; only one view is drawn at a time. The jaw is not animated. Each mesh retains `projectSourcePoint` for future source-to-screen hotspot projection, without adding hotspots in this stage.

Smoke uses the preserved 1342 × 1648 working texture and linear RGB motion mask. Its source anchor (603.5, 1578.5) inherits the volcano vent (937.5, 265.5) transform. The 62 px base remains fixed while upper regions advect, drift, expand, deform and dissipate over a seamless 12-second phase. The volcano's 1717 × 916 lava and crater masks are sampled by red channel in the same UV as the approved art. Slow light pulses stay inside those masks; the Stage 7.1 alpha feather is not applied again. A single offscreen background pass adds a small, feathered heat displacement above the vent on full quality, below 2.7 million render pixels; it never distorts the Tyrannosaurus or UI.

The fern and tree rigs use their six prepared weighted zones with strength 1, preserving roots, trunk and structural branches. Deterministically seeded distant ash (46), near ash (27) and vent embers (18) use one particle program and three depth positions. Light quality uses 25/14/10 particles and disables the heat pass. Contact-shadow ellipses inherit the existing foot geometry and cinematic `shadowOpacity` and render beneath the full-body animal only.

One Chapter 06 RAF scheduler reads monotonic elapsed time from a persistent ref. Scroll controls the camera, rock and shot; elapsed time controls all local effects. The clock pauses when the chapter is offscreen, the tab is hidden or motion is disabled, and resumes without resetting the phase. Reduced motion renders the rest poses, open eyes, fixed smoke and unchanged lava and stops continuous draws. Context loss immediately reveals the DOM fallback; restoration creates one fresh renderer. Texture, buffer, framebuffer and program resources are deleted on disposal. DPR is capped at 1.6.

## Visual corrections

- Fixed a WebGL framebuffer feedback loop found in the first Chromium capture; sky and smoke now render correctly through the heat pass.
- Corrected the heat-pass texture orientation and smoke base/dissipation interpolation.
- Increased only the portrait close-up rock peek from 0.35 to 0.55 so the eye and open mouth are visible at the encounter's midpoint. The 0.325/0.67 covered cuts and other camera factors are unchanged.
- Checked open, half-closed and closed eye states in exact-time GPU renders; the eyelid follows the source UV without a rectangular edge. Checked desktop Chrome and WebKit frames and phone-width Chrome frames. Volcano glow follows the channels; smoke remains attached to the vent; the full-body feet and shadows remain on the terrain; foreground occlusion and copy stay intact. The seven specified viewport formats were exercised in both Playwright browser engines. This is not a real iPhone test.

## Performance

Measured in headless Google Chrome and Playwright WebKit on this Mac at 1440 × 900, DPR 1, each phase on a fresh page for about 2.8 seconds after GPU startup. Each phase used one WebGL context and a 1440 × 900 drawing buffer. The table reports observed RAF cadence and **CPU submission** time, not GPU execution time. WebKit's timer rounds short CPU durations to milliseconds.

| Browser | Phase     | Mean FPS | Median FPS | P95 frame ms | Median CPU submit ms | Draw calls/frame |
| ------- | --------- | -------: | ---------: | -----------: | -------------------: | ---------------: |
| Chrome  | Valley    |     58.5 |       59.9 |         16.7 |                  0.3 |               13 |
| Chrome  | Encounter |     58.5 |       59.9 |         16.7 |                  0.6 |               14 |
| Chrome  | King      |     58.5 |       59.9 |         16.8 |                  0.7 |               22 |
| WebKit  | Valley    |     59.0 |       58.8 |         19.0 |          0.0 rounded |               13 |
| WebKit  | Encounter |     60.5 |       58.8 |         19.0 |          0.0 rounded |               14 |
| WebKit  | King      |     60.3 |       62.5 |         19.0 |          1.0 rounded |               22 |

The mobile Chrome check used a 390 × 844 drawing buffer and the correct GPU path in all three shots. FPS figures are browser/headless observations, not a guarantee on all devices. No GPU timer-query or physical-device profiling was available.

## Verification

- The three supplied rig validators ran in a separate temporary copy: 484 sampled frames per rig, zero triangle inversions, exact 12-second loop and zero-strength rest, and fixed T-Rex feet/fern roots/tree protected regions.
- New Vitest tests check four rig loops/rest poses, blink synchrony, planted feet, triangle orientation, smoke-to-vent registration and shipped mask dimensions.
- New Playwright tests check animation while scroll is stationary, pause/restart outside the chapter, reduced motion and WebGL context-loss fallback/recovery. Existing Chapter 06 tests check three reversible shots, covered cuts, parallax, shadows and seven target viewports.
- Full Playwright run: 225 passed, 2 skipped, 1 old expedition-structure test timed out with seven workers. That same test passed in isolation with one worker. After the portrait framing correction, the 18 Chapter 06 cases were repeated in both engines: 17 passed, 1 WebKit context-extension case skipped.
- TypeScript, ESLint, Prettier, all 36 Vitest tests, production build and `git diff --check` passed. The final Chapter 06 run after the last rendering change passed 17 cases with one WebKit extension case skipped.

## Remaining limits

The ZIP-only reference documents and smoke renderer could not be inspected directly. The heat pass is disabled on Light quality or when the drawing buffer reaches 2.7 million pixels. Static fallback is intentional on devices without usable WebGL; it does not reproduce local motion. User visual acceptance is still required before Stage 7 is considered complete. Stage 7.3, museum content, hotspots, sound, global transitions and deployment remain future work.
