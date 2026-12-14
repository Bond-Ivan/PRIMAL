# Stage 10.3 — Audio Mixing & Final Acceptance

## Status

Technical mix implemented. User artistic audio acceptance remains pending; Stage 10 as a whole is not marked artistically accepted. No music, five optional P2 cues, new sound source or new animal animation was added. The 18 CC0 production files are unchanged at 9.52 MiB, so `AUDIO-CREDITS.md` remains valid without edits.

## Mix configuration

The persisted master defaults to **0.7** and ramps on volume changes. Existing channel levels are Ambience **1.0**, Environment **0.75**, Creatures **0.45**, Interface **0.5**, reserved Music **0**. The manifest lists each cue's runtime dB adjustment. These are linear gain changes in the shared Web Audio graph; no blanket normalization, compression or limiter was applied. Cues retain their source dynamics. Museum beds remain roughly 14–18 dB quieter than expedition beds in the representative mixes. Distant calls and wingbeats remain below or near their environments; the king's roar has a controlled accent without clipping.

FFmpeg measured 10-second representative simultaneous mixes at the default master level, without normalizing `amix`: Dawn −41.6 dBFS mean / −26.5 peak; Forest −38.6 / −23.5; Sky −39.9 / −26.9; surface River −39.3 / −21.3; deep River −42.6 / −24.1; Ocean −38.1 / −24.2; King −36.9 / −23.8. Archive, Species Details and About measured −53.0, −54.6 and −55.5 dBFS mean. Five chapter overlap mixes measured peaks from −23.0 to −20.8 dBFS; the King plus roar measured **−18.9 dBFS peak**. A conservative sum of source peak bounds for four simultaneous loops plus the roar remains below full scale even at master 1.0. No limiter was needed. These electrical measurements do not establish subjective loudness.

## Space, loops and transitions

The original stereo recordings remain stereo. Distance is expressed through the already filtered sources and restrained cue gain. Mono downmix checks of all 14 beds changed mean level by less than 0.1 dB at the available measurement precision. No artificial 3D simulation or cursor-linked volume was added because the existing scenes do not provide stable emitter coordinates.

All 14 AAC beds were tested wrapping in the active AudioEngine in Chromium and WebKit. The Stage 10.2 decoded seam analysis remains valid because the files did not change (largest sample jump 0.00126; one-second edge RMS ratios 1.01–1.41). These are technical checks; an audible seam or repeated texture on physical speakers still needs user listening.

The five chapter transitions, reverse traversal and river surface/deep transition use the existing fades. The river's prior audio switch used an early surface-approach phase. It now begins near the visual split-level descent at 0.86 chapter progress and reverts below 0.82, avoiding rapid toggling at the waterline. The destination/active loop limits remain three/four. One-shot cues fade for 150 ms and release after 180 ms on chapter or route exit, while a river cue may continue across its surface/deep sub-environments. The four cue triggers continue to follow visible wing motion, crocodilian jaws and the king's encounter/reveal; the roar is an artistic accent, not lip synchronization.

## Verification and performance

Typecheck, ESLint, Prettier, 57 Vitest tests and the production build passed. Targeted Chromium/WebKit Stage 10.3 audio checks passed (4/4): all 14 loop wraps through AudioEngine, five chapter fades and reversal, river descent and Sound Off. The existing 16 Stage 10.2 audio browser checks also passed. The five previously unstable visual cases passed together in a sequential Chromium run (11 viewport/test variants). The required routes, six chapters, five bridges, Flying Leaves, parallax, animal scenes and educational dialogs were exercised by the full browser suites.

Two complete 368-case Chromium/WebKit regressions did **not** finish cleanly. The sequential, one-worker run had 364 passed, two expected skips and two visual failures (Ocean readiness and King reduced-motion resume); both passed in isolation. Their entry setup was corrected to bring the scenes into view, and both targeted checks passed. The later two-worker run had 363 passed, two expected skips and three visual failures (King pixel comparison, River readiness and Forest 5% progress). All three passed in targeted sequential reruns across both browsers (6/6). No audio test failed in either full run. This load-sensitive visual instability remains a regression limitation; targeted passes do not make either full run green.

A verified 120-frame headless comparison at 1440 × 900 waited for the forest panorama to load and the King WebGL renderer to become active. Chromium forest median/p95 were 16.7/16.8 ms with sound off and 16.7/16.7 ms on; King was 16.7/16.8 off and 16.7/16.7 on. WebKit forest and King were both 17/19 ms in both states. The King frame counter advanced while sampling. This short local result found no sustained frame-time regression, but does not establish GPU load, long-session behavior or physical-device performance. Audio streams remain lazy and bounded; context, modal, visibility and cleanup tests cover resource lifecycle.

## Remaining acceptance

This environment has no verified subjective listening path. The user should listen on headphones and speakers, then on a physical phone: hear each chapter for more than one loop, cross all five boundaries in both directions, pause at the river waterline, check the four animal moments, read in all three museum routes, and test Sound Off/volume while an educational dialog is open. Confirm or request mix changes before Stage 10 is marked artistically accepted. WebKit automation is not a physical iPhone test. No push, merge, deployment or Stage 11 work was performed.
