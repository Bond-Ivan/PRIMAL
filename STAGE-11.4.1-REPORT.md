# Stage 11.4.1 — Cinematic Parallax Enhancement, Scene 01 V2

**Status:** Technical integration and targeted acceptance complete on `stage-11-responsive-performance`; user visual acceptance pending. Stage 12 has not started.

## Implementation

- Installed the approved V2 package's 14 PNG and 14 WebP files after SHA-256 verification. Source archive: `PRIMAL-Scene01-Codex-v2.zip` (`2266006f306ec62d0aac96048baa6e4893e668258e54adc07b88ba6d4108bc5c`). The 1672 × 941 registration and alpha channels remain intact.
- Built `s01-terrain-v2` from the approved prototype's `buildTerrain` output. It combines layers 04–07 and 11 with the original `s01-dawn-titans-base.png` using the `foothills`, `pool`, `woods` and `bank` joins. This surface is rendered once; its source layers are not displayed again. The WebP is 274,504 bytes, with a PNG fallback.
- Added independent sky, distant mountain, right massif, side rock, near fern and hanging branch planes. One typed Scene 01 config holds their X/Y amplitudes and scroll depth. The terrain, both sauropods, shadows, foot detail and masked water share `world-camera`; the 08/09 masks never appear as white images. The water effect uses a 480 × 284 canvas and pauses with the existing ambient lifecycle.
- Kept the original panorama as the loading/error fallback. The V2 composition appears only when all eight visible assets load, and the fallback remains until the entrance fade finishes. Preserved the existing ScrollTrigger, Lenis, idle camera, chapter transition, educational panels, sound and three locales.
- Adjusted portrait composition at 320–768 px so the hero's head, feet and the distant animal remain visible. Fixed a WebKit Escape race in the existing premium mobile drawer discovered during integration testing.

## Verification

- TypeScript, ESLint, Prettier, translation completeness (835 strings, three languages), 58 Vitest tests, production build and `git diff --check` passed.
- Initial related Playwright run: 50 passed, one existing conditional skip, one WebKit mobile-menu Escape failure. After fixing the event-order race, all six targeted mobile-navigation cases passed in Chromium/WebKit. Final Dawn and Smoke repeat: 16/16 passed. The new depth/terrain test passed in both engines.
- Visually inspected the approved prototype's Panorama, 14 Layers and Terrain modes and its opening, reveal and near references. Reviewed 0, 15, 25, 35, 50, 65, 75, 85 and 100% camera states, return to 0%, five pointer positions per state, a 5 × 5 pointer grid and extreme pointer screenshots. Tested nine requested viewports from 320 × 568 to 2560 × 1440. No horizontal overflow, missing assets or browser exceptions were observed. Terrain-only captures and close-ups of both cliff bases are in the separate `stage-11.4.1-review` output directory, outside Git.
- Artificially delayed a V2 image to check the fallback-to-composite transition. The original panorama stayed visible until the new scene was ready.

## Limits

Real-device GPU memory and frame-time measurements were not available; no FPS claim is made. The supplied V2 remains subject to the user's artistic approval. No push, merge or deployment was performed.
