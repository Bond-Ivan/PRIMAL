# Stage 6.2 — Mosasaur Animation & Living Ocean

## Checkpoint and scope

- Working directory: `/Users/ruabaie/Desktop/primal-before-humanity-stage-3.2`; branch: `stage-6-into-the-depths`; starting HEAD: `8dcfc29` (Stage 6.1).
- The accepted Stage 6.1 ocean composition, one Chapter 05 section, two named views, local scroll progress and camera trajectory remain intact. Chapters 01–04, six-chapter navigation, museum data and Chapter 06 were not edited.
- The supplied `PRIMAL_Stage6_Working_Assets.zip` was reused from the verified extraction at `/private/tmp/primal-stage6-pack`. `node rig/validate.mjs` was rerun: 96 states (48 phases at strengths 1 and 1.15), zero inverted triangles. The Stage 6.2 manifest matches SHA-256 and byte counts for all eight retained source and six runtime files. Original working images are unchanged.

## Mesh and swimming

`mosasaurPose.ts` adapts the supplied `rig/pose.mjs` to TypeScript while preserving its weight, phase, pivot and source-coordinate calculations. A fixed 151 × 69 grid contains 10,419 vertices and 20,400 indexed triangles. Its original UV and topology remain static. `mosasaurRenderer.ts` uses one WebGL 1 Canvas with retained UV/index buffers and a single position-buffer update per draw. The 2396 × 1076 untrimmed rig texture already includes its +112/+176 source offset; the Canvas frame accounts for that offset once. The master image and rig Canvas are mutually exclusive visible representations of one animal.

The original 4.8-second cycle drives a gradual tail wave and four separately phased fin deformations. Strength follows the existing reveal from 0.62 at distance to 0.90 in Leviathan, below the validated 1.15 maximum. The head and central core stay stable. Unit checks cover the 4.8-second loop, source projection, static UV/topology, fin and tail displacement and positive triangle area. Nine browser poses from 0° through 360° were inspected at fixed camera positions; the head, fin roots, tail and full silhouette remained continuous. The mesh falls back to the static master if WebGL is unavailable or rendering fails.

## Light and marine environment

The supplied GLSL caustic function samples the rig receiver mask in original UV space, so moving highlights follow the deformed tail and fins. Four CSS caustic layers sit inside the same transforms as the ocean base, midground and left/right foreground rocks. Their alpha textures retain the exact luminance of the supplied grayscale masks; FFmpeg alpha extraction compared with each source at infinite PSNR. Browser checks cover mask URLs, pixel-aligned rock/overlay frames, the rig/source offset, pointer travel, resize and narrow screens. The base mask uses the source plate's cover placement. Light uses modest strength (0.22 Full, 0.12 Light on the animal) and runs on autonomous time.

One 836 × 471 2D Canvas resamples the unchanged upper ocean plate in slow, low-opacity strips. Two soft sun gradients drift and vary gently. Three existing fish move on independent low-frequency paths within their original depth planes. A second 2D Canvas holds 52 motes and eight occasional bubbles in Full; Light retains 18 motes and three bubbles. The original rock and fish graphics remain fixed in shape.

One Chapter 05 RAF owns the natural clock, mesh and both 2D canvases. Fixed-scroll 20-second checks at Ancient Ocean and Leviathan showed 20 seconds of autonomous time, 600 rig frames and 600 surface/atmosphere frames in each view with no scroll movement. Separate browser frame comparisons at fixed camera and forced neutral pose or lighting yielded finite PSNR (43.64 dB for evolving light and 41.94 dB for evolving pose), confirming visible pixel changes beyond active loop counters. Motion off and reduced motion show the static composition; Light retains lower-cost swimming and effects. The clock pauses offscreen or in hidden tabs, resumes without a large delta and survives live Quality/Motion changes. WebGL buffers, textures and program are deleted when its effect is replaced; the context is explicitly lost once its Canvas leaves the document.

## Browser and performance checks

Chromium and WebKit emulation cover desktop, tablet, ten Stage 6.1 control viewports, mobile portrait and high DPR. The existing scene suite checks Chapter 04→05 and 05→06 handoffs, reverse scroll, parallax depth, silhouette visibility and horizontal overflow. Stage 6.2 checks one animal, three Canvas nodes, moving fish/caustics, real pose/lighting pixels, Motion off, Light, reduced motion, no-WebGL fallback, hidden/offscreen pauses, resize, mask alignment and live settings changes. Desktop and WebKit mobile frames were visually inspected; no flipped texture, detached fin, doubled silhouette or exposed edge was observed. Browser emulation is not a physical-device check.

At a fixed 1440 × 900 Chrome viewport, each 20-second Full sample (Ancient Ocean and Leviathan) measured 60 RAF frames/s, p95 frame interval 16.8 ms, about 30 mesh and 30 effects draws/s, zero long tasks, three Canvas nodes and one WebGL context. These are observations in this test environment, not a guaranteed device frame rate. The CSS mask blur trial reduced WebKit mobile DPR 3 to about 8 FPS; it was removed. A final fixed-camera WebKit 390 × 844, DPR 3, 10-second sample measured 60 RAF frames/s and p95 18 ms in both modes. Full drew about 28.4 mesh and 28.4 effects frames/s; Light drew about 18.9 mesh and 14.9 effects frames/s. The source-size mesh rendered at 758 px wide on this phone; a 1440 × 900 Chrome Light sample capped it at 960 px, measured 60 RAF frames/s, p95 16.7 ms, about 18.7 mesh and 15 effects draws/s. All three samples had three Canvas nodes, fixed scroll position and zero horizontal overflow.

## Technical verification

- Geometry validator: 96/96 states, zero inversions.
- Animation asset manifest: 14/14 hashes and byte counts match.
- Focused Stage 6.2 Playwright: 12/12 across Chromium and WebKit after the live settings regression fix.
- Full Playwright: 182/182 across Chromium and WebKit (two workers).
- TypeScript typecheck, ESLint, Prettier, 28/28 Vitest/component tests, production build and `git diff --check` pass. The build retains its existing advisory for a JavaScript chunk over 500 kB.

## Limitations and next gate

Chapter 05 awaits user acceptance. The browser measurements are from emulated devices; performance and appearance on a physical phone remain unverified. The application still has its existing Vite large-chunk advisory. Stage 6.3 remains a separate gate for cinematic handoff and museum content; no educational panels, discoveries, sound, video, new scene, push or deployment were added here.

Changed files: `src/scenes/Scene05IntoTheDepths.tsx`, `src/scenes/ocean/Ocean.module.scss`, `src/scenes/ocean/mosasaurPose.ts`, `src/scenes/ocean/mosasaurRenderer.ts`, `src/scenes/ocean/oceanEnvironment.ts`, `src/scenes/ocean/mosasaur-rig.json`, `.prettierignore`, `tests/mosasaurPose.test.ts`, `tests/e2e/ocean-living.spec.ts`, `assets/scene-05/animation-manifest.json`, source rig/masks in `assets/scene-05/`, runtime rig/masks in `public/assets-optimized/scene-05/`, this report, `STAGE-6-MASTER-SPEC.md`, `PROGRESS.md`, `ANIMATION-ARCHITECTURE.md`, `ROADMAP.md`, `README.md` and `ARCHITECTURE.md`.
