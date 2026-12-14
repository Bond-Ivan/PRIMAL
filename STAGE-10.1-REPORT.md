# Stage 10.1 — Audio Engine & Sound Architecture

## Status and source

Implemented on `stage-10-sound-design` from Stage 9.3 checkpoint `3b56073`. Internal technical verification completed on 2026-12-11; the local checkpoint follows these checks. Stage 10.2 has not started. The active Git root and Vite working directory are `/Users/ruabaie/Desktop/primal-before-humanity-stage-3.2`.

## What changed

- Replaced the unused Stage 1 audio stub with one lazy `AudioEngine` based on a shared Web Audio graph and streamed media elements for future long loops. Master and five logical channel gains ramp, with fades, crossfades, per-channel levels, destination and total loop limits, one-shot limits, cooldowns, route and modal ducking, tab suspension, cancellation and resource cleanup.
- Added one `AudioRuntime` under the shared scroll runtime. It observes existing route, active chapter, river phase, global transition, dialog and visibility state. Six chapters and three museum route types have typed environment presets. Scroll updates in one environment do not restart sources; reverse movement and page changes select the correct preset.
- Added a compact Sound Control in the global header with explicit click/tap activation, master slider, keyboard access and persisted preferences. Sound defaults off. A stored on preference waits for another gesture after reload, and blocked playback leaves an actionable retry state. The UI reports that the sound library is still empty.
- Inventoried zero production audio files. The typed registry defines 23 cue slots with no source URLs. The manifest calls for 18 required and five optional licensed files in Stage 10.2. No music, purchased service, unverified file or automatic animation event was added.

## Verification

- TypeScript, ESLint and Prettier passed. Vitest: 54 tests passed across 17 files. Production build passed; its pre-existing large-main-chunk advisory remains. `git diff --check` passed before the checkpoint.
- AudioEngine unit tests cover lazy creation, fades, streamed crossfade, unchanged-loop reuse, modal ducking, hidden-tab pause/resume, missing sources, one-shot cooldown and cleanup.
- Browser audio tests in Chromium and WebKit: 8 passed. They cover explicit activation, off/on, volume persistence, no autoplay after reload, blocked playback recovery, six chapter environments, museum routes, dialog ducking and tab visibility.
- Final full Playwright regression across all six chapters, five atmospheric bridges, Flying Leaves, Archive, Species Details and About: 354 passed, two existing intentional WebKit skips, zero failures (Chromium and WebKit, 11.3 minutes). One retry was permitted but none was needed in this final run.

Two earlier diagnostic full runs hit three intermittent waits in existing scene/transition tests under browser load. The two Chromium cases each passed three isolated repeats; the WebKit route return passed five isolated repeats. The final complete run passed without a retry. No source defect in those scenes was reproduced.

The active local Vite server serves this Git root at `http://localhost:4179/`.

## Limits

No production audio is present, so subjective sound design, real-device loudness, seamless-loop quality and mobile Safari playback with final files remain for Stages 10.2–10.3. The old production build chunk-size advisory is unrelated to the audio layer. No push, merge or deployment was performed.
