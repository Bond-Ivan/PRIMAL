# PRIMAL — Stage 4.2 report

**Chapter:** Masters of the Sky · Cretaceous · Chapter 03
**Branch:** `stage-4-masters-of-the-sky`
**Status:** Implemented and internally verified. Chapter 03 user acceptance remains planned for Stage 4.6.

## Baseline and graphic audit

Stage 4.1 was clean and locally committed before this work. The accepted Chapters 01 and 02, their camera, water, discoveries, museum panels, saved progress and the user's removal of flying leaves are unchanged. Eight cleaned environmental images remain separate depth layers. The original PNGs and all original masks in `assets/scene-03/` have not been modified.

The suspected horizontal brightness boundary below the title could not be reproduced as a hard pixel or alpha seam in a 1440×900 baseline. The far, mid and near cloud PNGs have smoothly feathered alpha at their source boundaries; hiding the near cloud did not remove a line. Disabling the title's separate radial darkening exposed a brighter but still readable frame. That unnecessary pseudo-gradient was removed before animation, without adding fog or blur. The regular Header boundary remains a separate site element.

## Runtime and camera

`useSkyAnimation` owns a single RAF weather clock. It uses capped delta time and never ties cloud, rain, water or idle time to scroll direction. The section is 310svh desktop and 270svh portrait; its viewport remains sticky at 100svh. Local progress is reversible from 0 to 1. Eight rigid environment layers each have separate camera, pointer, idle and local wrappers. No React state changes per frame. Text, navigation and settings remain outside world transforms.

At 1440px desktop width, pointer travel uses maximum X amplitudes of 8px sky, 10px far clouds, 12px mountains, 45px cliffs, 30px mid clouds, 65px near clouds and 110px foreground rocks. Y uses the smaller values in `skyConfig.ts`. Tablet pointer travel is 67% of desktop; portrait has no mouse travel. Pointer targets ease at 5.2/s and return to neutral on leave. Idle camera combines unsynchronized sine periods, reaching about ±21px X, ±12px Y and roughly 1–1.9% scale at the near plane; portrait uses 55% of this translation with a smaller scale. Scroll raises and advances the view through distinct per-depth translations and scales. The left and right rocks spread in opposite directions by up to 14.5% of viewport width on desktop and 10% on portrait, capped at 220px; they scale 9% desktop or 6% mobile from their outer bottom anchors. The late-scroll crop was reduced after visual review so both rocks remain in frame.

## Weather and natural effects

The far, mid and near cloud PNGs remain independent. Their primary copies drift downwind at 4.5, 13 and 26 CSS px/s; their secondary copies run at 86% of those speeds with separate starting locations and weaker opacity. Local vertical detail changes slowly. An image is recycled to the upwind side only after its complete measured bounds are beyond the viewport plus a 155px camera/parallax margin. A 30× temporary diagnostic time scale verified an offscreen wrap. There is no ping-pong or on-screen reset.

One shared wind signal stays positive near 0.22 with slow gusts. Three pooled Canvas rain planes sit behind cliffs, between cliffs and foreground rocks, and ahead of rocks, respectively. Baseline drop speeds are about 260/500/790 CSS px/s; traces are about 6/15/29px. The full-density 1440×900 capacities are about 140/145/55 particles. Local progress smoothly increases visible density from 32% to 85%. Every drop uses delta time, an individual speed and staggered initial position, and is recycled above the frame. Light quality uses 52% capacity and lowers internal Canvas scale; all rain canvases cap at 1280×720 pixels. Rain stays below chapter copy and navigation.

The original sun break at upper left gains a localized changing glow and two soft beams with separate periods; a small wet-rock light pool follows that source. Valley and lower-cliff haze occupy separate feathered regions and drift with wind. A procedural branching bolt appears in the right storm area around every 27–39 seconds. Its short localized glow and line fade within about 0.48 seconds; there is no full-screen flash or thunder. A diagnostic attribute triggered one bolt for visual inspection, then the production cadence remained unchanged.

## Waterfalls and masks

The cliff image and one 1086×362 Full-quality water Canvas occupy exactly the same 2172×724 aspect and nested transforms. Light quality uses 724×241. The ten individual original grayscale masks are loaded at their unchanged source coordinates. Runtime processing multiplies each mask by source image alpha and a water-biased luminance weight, reducing movement over dark rock while preserving soft waterfall edges. Each flow has its own downward source-texture phase and speed, with source-derived curved specular threads clipped to its mask. A combined mask clips the final moving water before local base mist and small spray particles are added. The original cliff pixels stay rigid. No moving texture is drawn on the rocks or vegetation.

| Mask | Source-coordinate active bounds | Review                              |
| ---- | ------------------------------- | ----------------------------------- |
| 01   | x444–489, y243–355              | Narrow left upper fall; aligned.    |
| 02   | x402–480, y345–550              | Left continuation; aligned.         |
| 03   | x761–848, y198–431              | Mid-left fall; aligned.             |
| 04   | x1053–1102, y415–564            | Narrow central lower fall; aligned. |
| 05   | x1282–1353, y148–571            | Main fall left channel; aligned.    |
| 06   | x1338–1525, y141–587            | Main fall wide channel; aligned.    |
| 07   | x1730–1772, y312–437            | Right narrow fall; aligned.         |
| 08   | x1661–1698, y346–449            | Right middle fall; aligned.         |
| 09   | x1606–1642, y444–520            | Right lower fall; aligned.          |
| 10   | x1789–1810, y176–274            | High right edge fall; aligned.      |

The combined mask spans x402–1810, y141–587 and matches the visible waterfall ensemble in a reduced 800px overlay. Each individual mask was dimension checked at 2172×724 and used independently. The hand-mapped source masks remain conservative; Stage 4.6 may refine small edge details if a later camera path exposes them. In a fixed Canvas comparison 2.2 seconds apart, 60% of visible water pixels changed, with a mean channel-plus-alpha delta of 88.6, confirming actual texture movement rather than merely moving the whole cliff. Reduced waterfall crops were visually reviewed: the water remains natural, with no bright rectangular bars or moving stone.

## Lifecycle, visual checks and performance

Effects stop outside the chapter, with a hidden tab, Motion off or reduced motion. Motion off resets spatial transforms and clears rain and water while retaining the underlying static composition. Quality light retains geometry, reduces particle count and Canvas resolution, and leaves the atmospheric world usable. Leaving and returning does not reverse cloud or waterfall time. Future pterosaurs, flight phases, wing transition and museum points have dedicated depth positions but are not implemented here.

At a stationary 1440×900 Chrome viewport over 22 seconds, weather time reached 22.63s, the shared runtime drew 680 frames, the water renderer drew 680 frames, and far/mid/near primary clouds traveled about 99/286/572px. Rain and water remained active with no pointer or scrolling. The measured average JavaScript draw work was 1.30ms per rendered frame. A 390×844 DPR 3 browser check measured about 0.98ms in Chromium and 1.87ms in WebKit, with three 333×720 rain canvases and no horizontal overflow. At 3840×2160 DPR 2, the rain canvases capped at 1280×720 and average draw work was about 1.24ms in Chromium. These are browser automation measurements of the runtime callback, not guaranteed physical-device frame rates.

Reduced JPEG previews no wider than 800px covered desktop, mobile, late scroll, a waterfall crop, 4K and the forced lightning. The mobile chapter retains sky, mountains, several falls, front rocks and readable copy. No final video or screenshot package was created. Browser emulation is not a physical device test. Source art still upscales at 4K; no artificial raster upscaling was added.

## Technical verification and delivery

Final checks passed: TypeScript (`npm run typecheck`), ESLint (`npm run lint`), Prettier (`npm run format`), Vitest (4 files, 9 tests), Playwright (66/66 tests across Chromium and WebKit), production build (`npm run build`) and `git diff --check`. New browser tests cover active weather, cloud drift and offscreen recycling, independent time, water pixel changes, mask registration, idle and scroll transforms, Motion off, Light quality, reduced motion, hidden tab, out-of-viewport cleanup and diagnostic lightning. The Stage 4.1 ten-viewport Chromium/WebKit test remains in the regression suite. Vitest emits the existing jsdom Canvas `getContext()` warning; browser Canvas tests pass. Vite emits a chunk-size advisory for the 538 kB minified entry bundle; it does not fail the build.

Changed code is limited to `Scene03MastersOfTheSky.tsx`, `src/scenes/sky/`, `tests/e2e/sky-motion.spec.ts` and the eleven public mask copies, plus project documentation. Original Stage 4 images and previous chapter implementation files were not modified. Stage 4.3 has not started; no push or deployment was performed.
