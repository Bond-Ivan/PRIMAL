# Progress

## Stage 1 — completed

- [x] Read the 139-page storyboard and v4 source library; use v4 eight-scene manifest as current source.
- [x] Inventory 103 PNG and 8 SVG; verify hashes, dimensions, bytes and real alpha.
- [x] Preserve source library and create asset audit.
- [x] Establish React/TypeScript/Vite route shell and eight typed scene boundaries.
- [x] Add design tokens, common UI and motion/audio extension points.
- [x] Keep sound inactive, inner pages editorially incomplete and draft scene art clearly marked.
- [x] Typecheck, ESLint, Prettier, 3 unit/component tests, production build and Chrome E2E smoke passed. Visual preview checked at 390, 1440 and 3840px.

## Stage 2 — Dawn of Titans, completed and visually accepted

- [x] Create `stage-2-dawn-of-titans` from Stage 1 commit `b357bb3`.
- [x] Integrate nine new original PNGs, eight isolated v4 assets and 17 WebP derivatives with manifests.
- [x] Build Header, Hero, 17-layer Scene 01, five reversible phases, pointer parallax, atmosphere and Field Note.
- [x] Check 320, 390, 768, 1024, 1440, 1920, 2560 and 3840px; capture six progress frames, responsive views, pointer corners and overlays.
- [x] Record five browser motion demonstrations and measure RAF intervals under documented conditions.
- [x] TypeScript, ESLint, Prettier, 4 Vitest/component tests, 6 Chromium/WebKit E2E tests and production build pass.
- [x] Stage 2.1: Ground both sauropods with corrected foot anchors and contact shadows inside the existing synchronized camera/terrain groups; verify desktop and mobile in Chrome and record new full-passage videos in `docs/stage-2.1/videos/`.
- [x] Stage 2.2: Constrain the riverbank mask, reduce lower fog, separate title transitions and refine mobile framing; save local screenshots and videos in `docs/stage-2.2/`. TypeScript, ESLint, Vitest (4), build and Chromium/WebKit E2E (8) pass. See `STAGE-2.2-REPORT.md`.
- [x] Stage 2.3: Replace independent near-world zoom with one shared camera for the panorama, both animals, shadows and foot-level detail; retire five conflicting overlays; refine foreground travel and mobile camera. Save new desktop/mobile videos, frames and camera measurements in `docs/stage-2.3/`. See `STAGE-2.3-REPORT.md`.
- [x] Stage 2.4: Increase the shared camera zoom, animate existing foliage with independent wind cycles, and add one masked Canvas for waterfalls, river, spray, mist and local sunlight. Stop ambient work outside the viewport, in hidden tabs, with Field Note open, Motion off, Quality light or reduced motion. Save five new local videos and screenshots in `docs/stage-2.4/`. See `STAGE-2.4-REPORT.md`.
- [x] Stage 2.4 zoom revision: raise the shared peak camera scale to 1.35 desktop and 1.212 mobile at 75–90% progress; keep both animals, contact shadows and terrain in one transform. Save revised desktop/mobile passages and peak frames in `docs/stage-2.4/zoom-revision/`.
- [x] Stage 2.4 visual follow-up: remove the full-stage dark shade, raise peak zoom to 1.455 desktop/tablet and 1.2756 mobile, and speed up the five foliage wind cycles by 40%. Save updated desktop, tablet and mobile frames and recordings in `docs/stage-2.4/zoom-45-wind-revision/`.
- [x] Stage 2.4 seam follow-up: identify the hard line as the top edge of the contained raster vignette at 230 physical pixels in the user's viewport; remove that overlay from Scene 01 and restore the Header styling. Preserve the panorama and all camera/ambient motion.
- [x] Stage 2.5: add four camera-projected discovery points, four sourced Field Notes, a shared metric Compare Scale, and a persistent Expedition Journal with separate discovery and chapter progress. Preserve Scene 01 art and camera keyframes; restore camera state after browser reload. Save local desktop, tablet and mobile acceptance media in `docs/stage-2.5/`. See `STAGE-2.5-REPORT.md`.
- [x] Stage 2.6: integrate seven supplied PNGs and optimized WebP derivatives; rebuild the three educational panels with image-led museum layouts, measured 26 m / 1.75 m / 12 m comparison, retained journal progress, and reversible entrance/exit animations. Preserve Scene 01 art, camera, parallax and chapter transition. Save acceptance media in `docs/stage-2.6/`. See `STAGE-2.6-REPORT.md`.
- [x] Stage 2.7: center all three museum dialogs with scrollable content and fixed actions; add cursor parallax to all four Field Note illustrations; align the measured PNG comparison on one 0–40 m ground line; refine journal interactions and responsive layouts. Save desktop/mobile acceptance media in `docs/stage-2.7/`. See `STAGE-2.7-REPORT.md`.
- [x] Visual acceptance by the user on 2026-12-05; finalize Stage 2 in a local commit.
- [x] Final verification: TypeScript, ESLint, Prettier, Vitest (7), Playwright Chromium/WebKit (30), production build, asset integrity and Git diff checks.

## Stage 3 — The Ancient Forest, completed and visually accepted

- [x] Verify the clean Stage 2 base, current branch, 25 source PNGs and their SHA-256 entries.
- [x] Add five reversible forest phases with one active panorama, shared world camera, foreground parallax and grounded animals.
- [x] Add living foliage, water highlights, local mist, dew, light and particles with viewport, tab and preference gating.
- [x] Add five projected discoveries, five sourced Field Notes, Discovery Lens, Dryosaurus Compare Scale and a shared nine-note journal.
- [x] Preserve Scene 01 composition and four existing discoveries; save original PNGs and separate WebP derivatives.
- [x] Save Stage 3 screenshots and ten local acceptance videos in `docs/stage-3/acceptance/`.
- [x] Stage 3.1: remove six incompatible cutout overlays, ground the clearing animals and Glyptops, correct all five markers, preload phase art, and refine mobile composition and transitions. Save ten revised videos and phase screenshots in `docs/stage-3.1/acceptance/`. TypeScript, ESLint, Prettier, Vitest (9), Playwright Chromium/WebKit (46) and production build pass. See `STAGE-3.1-REPORT.md`.
- [x] Stage 3.2: add separate autonomous camera motion to both chapters; animate spatial fern leaves, local forest light and haze, and masked puddle and stream water; use the supplied opaque looping video for the canopy with a static fallback. Preserve museum interactions, grounded animals and reduced-motion modes. See `STAGE-3.2-REPORT.md`.
- [x] Stage 3.3 implementation: remove incompatible foreground and incomplete leaf cutouts; reposition Ornitholestes and mobile Glyptops; refine masked water, canopy framing and text gradient; replace the reverse half of the canopy video with a forward-only one-shot. See `STAGE-3.3-REPORT.md`. The user subsequently accepted Stage 3.
- [x] Stage 3.3 review follow-up: ground the first chapter's left tree across square and tall viewports, soften the foot rock, and reduce forest stream/puddle motion after user feedback. Repeat visual and technical checks; Stage 3 was later visually accepted by the user.
- [x] Extend masked water motion to the forest entrance stream and clearing pool. All four water-bearing forest phases now animate; the canopy has no water layer. After the user found the motion too faint, strengthen moving reflections and local ripples in the forest and add river-masked highlights in the first chapter. Paired reduced-size frames and a timed Canvas comparison cover the result; the user later visually accepted Stage 3.
- [x] Reduce water-layer opacity after the next user review and exclude the entrance-bank patch. The subsequent flying-leaves trial was removed at the user's request; neither chapter renders flying leaves. The user visually accepted Stage 3.
- [x] User visual acceptance and final local Stage 3 commit. No push or deployment.

## Stage 4 — Masters of the Sky, completed and visually accepted

- [x] Stage 4.1: verify 18 original and 18 cleaned assets against SHA-256, preserve all source images and 11 waterfall masks, and derive eight active WebP assets.
- [x] Replace the Scene 03 placeholder with separate sky, cloud, mountain, cliff and foreground-rock layers and responsive chapter copy. Save local screenshots in `docs/stage-4.1/` and document extension points in `STAGE-4-MASTER-SPEC.md`.
- [x] Stage 4.1 implemented and internally verified; subsequently visually accepted with Chapter 03.
- [x] Stage 4.2 — Living Atmosphere & Advanced Parallax: one shared weather clock, three one-way cloud planes, three depth-separated rain planes, ten individually masked waterfalls plus a combined coverage mask, local mist/spray, sunlight, rare lightning, pointer/scroll/idle camera motion and responsive quality gates. Internally verified; see `STAGE-4.2-REPORT.md`.
- [x] Stage 4.3 — Pterosaur Animation Rig: independently deformed left and right GLIDE textures on one WebGL mesh canvas, fixed shoulder registration, body overlap, autonomous glide/wingbeat cycle, Motion/Quality gates and internal Rig Lab. Implemented and internally verified; see `STAGE-4.3-REPORT.md` and `PTEROSAUR-RIG-MAPPING.md`.
- [x] Stage 4.4 — Cinematic Flight & Storytelling: five reversible beats, depth-dependent camera response and autonomous flight, two distant flyers, cloud crossings, cliff-only dynamic shadow and a close-wing passage to the existing Chapter 04 placeholder. Internally verified; see `STAGE-4.4-REPORT.md`.
- [x] Stage 4.5 — Interactive Museum Experience: five source-linked Field Notes, four projected anatomical markers, an independent Wingspan Compare Scale action, Inspection Mode, mobile exploration list and shared Expedition Journal. Internally verified; see `STAGE-4.5-REPORT.md`.
- [x] Stage 4.5.1 — Hotspot & Exploration Interface Refinement: retain projected markers through the large Chapter 03 inspection view, fade before the real wing passage, calibrate crest/beak anchors, separate crowded mobile markers with a leader, and reuse the shared wide museum actions. Implemented and internally verified; see `STAGE-4.5.1-REPORT.md`.
- [x] Stage 4.6 — Final Polish & Acceptance: audited all five beats, atmosphere, rig, museum and responsive views; replaced the translucent double-wing handoff with an opaque masked entrance, delayed full cover and verified exit/reverse. See `STAGE-4.6-REPORT.md`.
- [x] Keep Explore the Sky action labels inside their buttons at desktop, tablet and phone widths.
- [x] User visually accepted Chapter 03 and all Stage 4.1–4.6 work, including Stage 4.5.1, on 2026-12-08. Chapters 01, 02 and 03 are accepted.
- [x] Final checkpoint: TypeScript, ESLint, Prettier, Vitest/component tests (20), Playwright Chromium/WebKit (98), production build, 61 Chapter 03 asset hashes and `git diff --check` pass.

## Stage 5 — River of Armor, completed and visually accepted

- [x] Stage 5.0: verify and preserve the user supplied working pack, including 11 originals and 32 other SHA-256 manifest entries.
- [x] Stage 5.1: replace Chapter 04 placeholder with River Approach and Triceratops at the Water, two independently registered wet animals, six active spatial planes, three registered masks, responsive camera and pointer/scroll/idle depth. See `STAGE-5.1-REPORT.md`.
- [x] Stage 5.1.1: anchor the base and both wet Triceratops to one river camera transform; preserve independent rocks and vegetation depth, responsive layouts and water mask registration. See `STAGE-5.1.1-REPORT.md`.
- [x] Stage 5.2 — Dynamic Water & Atmosphere: one masked WebGL water surface across the base and wet cutouts, deformed baked reflections, anchored ripples, restrained wind and moving local atmosphere; internally verified. See `STAGE-5.2-REPORT.md`.
- [x] Stage 5.3 — Crocodilian Reveal & Open Jaws: initial reversible river episode, gradual eye/head reveal under a fixed waterline, registered ripples and reflection, one-shot splash and distinct jaws framing; internally verified. See `STAGE-5.3-REPORT.md`.
- [x] Stage 5.3.1 — Cinematic Flow & Crocodilian Scale Refinement: unify Chapter 04 under one local scroll, reduce the surface animal, connect the early eyes and transition between river compositions without a page seam. Internally verified; see `STAGE-5.3.1-REPORT.md`.
- [x] Stage 5.4 — Split-Level Descent & Museum Experience: delivered for review but not accepted; see `STAGE-5.4-REPORT.md`.
- [x] Stage 5.4.1 — Underwater Animation & Museum Refinement: three depth framings, autonomous surface and underwater effects, responsive museum silhouettes and clean fish art internally verified; see `STAGE-5.4.1-REPORT.md`.
- [x] Stage 5.4.3 — Critical Recovery: remove the duplicated approach title, restore the scroll-controlled split reveal and descent, remove the black exit layer, and expand Chapter 04 to 14 discoveries. Preliminarily approved; see `STAGE-5.4.3-REPORT.md`.
- [x] Stage 5.5 — Final Polish & Acceptance: conservative visual and technical audit, updated regression checks, and Desktop Git checkpoint. Internally verified, then accepted by the user on 2026-12-09; see `STAGE-5.5-REPORT.md`.

## Between Stages 5 and 6 — six-chapter structure migration

- [x] Preserve the accepted Stage 5 checkpoint `c6382b9` and create `chore/six-chapter-expedition` from it.
- [x] Register exactly six ordered chapters, keep Chapters 01–04 and their anchors, move Into the Depths to Chapter 05, and create the renamed Chapter 06 preview.
- [x] Remove The Plated World and The Hunt from runtime while retaining historical source art and Git history.
- [x] Update chapter counters, navigation, archive, document-height progress, safe retired hashes, and discovery counting without changing accepted Field Note IDs or storage keys.
- [x] Update the Stage 1–12 roadmap and record the previous eight-chapter plan as historical scope.
- [x] Complete browser and technical audit: 24 Vitest/component tests, 162 Chromium/WebKit E2E tests, TypeScript, ESLint, Prettier, production build and `git diff --check` pass. See `EXPEDITION-STRUCTURE-MIGRATION-REPORT.md`.

## Stage 6 — Into the Depths

- [x] Stage 6.0 — verify the supplied 82-file asset pack and 96-state rig; preserve originals and references outside runtime.
- [x] Stage 6.1 — replace Chapter 05 preview with one layered ocean chapter, The Ancient Ocean and Leviathan compositions, a single static mosasaur, reversible approach, depth-separated parallax and responsive layout. Internal visual and browser review complete; see `STAGE-6.1-REPORT.md`.
- [x] Stage 6.2 — integrate the prepared mesh, calm tail and four-fin swimming, registered dynamic caustics, living water, sunlight, fish, particles and bubbles. Visual baseline approved by the user. See `STAGE-6.2-REPORT.md`.
- [x] Stage 6.3 — add seven sourced Field Notes, five mesh-projected anatomical markers and one ocean marker, Inspection Mode, a shared-metre Compare Scale, Explore the Depths and persistent Journal progress. Preserve the accepted living scene and verify desktop/mobile interaction and chapter handoffs. Internally verified and accepted with Stage 6 on 2026-12-09. See `STAGE-6.3-REPORT.md`.
- [x] Stage 6.4.1 — refine the seven Chapter 05 Field Note images, replace the scale profile with a 12 m representative illustration, and restore native wheel/touch scrolling in the shared museum panels across Chapters 01–05. Internally verified and accepted with Stage 6 on 2026-12-09. See `STAGE-6.4.1-REPORT.md`.
- [x] Stage 6.4 — final audit, user visual acceptance and local Git checkpoint; see `STAGE-6.4-REPORT.md`.

## Stage 7 — The King of the Cretaceous

- [x] Stage 7.0 — verify the supplied working asset pack and final cinematic references.
- [x] Stage 7.1 — integrate eleven volcanic layers, registered smoke and contact shadows, one scroll-controlled camera, three reversible compositions and rock-covered animal shot changes. Visually accepted by the user. See `STAGE-7.1-REPORT.md`.
- [x] Stage 7.2.1 correction on the Stage 7.1 baseline — add visible mouse parallax, lock midground rocks to terrain and protect both covered shot changes. Visually accepted by the user. See `STAGE-7.2.1-REPORT.md`.
- [x] Stage 7.2 — animate both Tyrannosaurus views, blink, smoke, masked lava/crater light, heat, six-zone ferns and tree, ash and embers in one WebGL scene with reduced motion and static fallback. Visually accepted by the user. See `STAGE-7.2-REPORT.md`.
- [x] Stage 7.3 — eight sourced museum discoveries, registered hotspots, individual artwork, 12 m profile comparison, shared journal and responsive panel. Internal technical review complete; user visual acceptance is pending. See `STAGE-7.3-REPORT.md`.
- [x] Stage 7.4 — final visual, functional, performance and six-chapter regression audit; no new source defect reproduced. Technical checks passed (39 Vitest, 232 Chromium/WebKit Playwright passed, two intentional WebKit skips, typecheck, lint, format, build and Git diff check). Local Stage 7 checkpoint complete; user visual acceptance pending. See `STAGE-7.4-REPORT.md`.
- [x] Stage 7.5 — add five individual, zero-height atmospheric bridges between the six existing chapters. Browser pixel checks confirm softened seams in both directions, with seven responsive viewports and reduced motion; full regression result is in `STAGE-7.5-REPORT.md`. Visual acceptance is confirmed in the Stage 9.1 brief.

## Stage 8 — Archive, Species Details & About

- [x] Stage 8.1 — inventory nine featured animals, create a typed Species Registry and a dedicated `/archive` exhibition with scientific filters, search, chapter links and shared journal progress. Internal visual and technical review complete; user visual acceptance pending. See `STAGE-8-MASTER-SPEC.md` and `STAGE-8.1-REPORT.md`.
- [x] Stage 8.2 — nine individual Species Details pages with distinct art direction, scientific profile, anatomy and existing Field Notes, scale comparison, habitat, gallery, sources, adjacent navigation and URL-persistent Archive filters. Internal visual and technical review complete; user visual acceptance pending. See `STAGE-8.2-REPORT.md`.
- [x] Stage 8.3 — cinematic editorial About page, six linked worlds, sourced methodology, transparent artistic reconstruction, interactive Chapter 06 layer study and responsive review. Technical verification complete; user visual acceptance pending. See `STAGE-8.3-REPORT.md`.
- [x] Stage 8.4 — audit Archive, all nine animal pages, About, scientific metadata, navigation, journal progress, responsive Hero composition and the six-chapter regression. Correct mobile animal crop and the desktop sauropod crop; extend registry resource/source tests. Technical review complete; user visual acceptance pending. See `STAGE-8.4-REPORT.md`.

## Stage 9 — Global Motion Polish

- [x] Stage 9.1 — one route transition lifecycle with route-aware atmospheres, cancellation, Back/Forward, Archive query and position restoration, pinned chapter targeting and reduced motion. Internal technical and visual review complete; user visual acceptance pending. See `STAGE-9-MASTER-SPEC.md` and `STAGE-9.1-REPORT.md`.
- [x] Stage 9.2 — restored contextual Flying Leaves with four approved cutouts, three depth planes, independent wind/pointer/scroll movement, adaptive density, reduced-motion and modal gates. Internal technical and visual review complete; user visual acceptance pending. See `STAGE-9.2-REPORT.md`.
- [x] Stage 9.3 — Global Motion Polish & Acceptance: aligned forest phase actions with the opaque cut; audited motion, parallax, Flying Leaves, six chapters, five atmospheric bridges and the museum routes. Internal technical and visual acceptance complete; user visual acceptance pending. See `STAGE-9.3-REPORT.md`.

Stage 7.5 is visually accepted; Stage 8 is technically implemented and awaits the user's final visual acceptance. Stage 9.1–9.3 have completed internal technical and visual review and await the user's final artistic acceptance. The five inter-chapter atmospheres and chapters 01–06 remain intact. Stage 10.1 now supplies the silent-by-default audio architecture; the 18 required Stage 10.2 CC0 assets are installed; Stage 10.3 technical mixing is complete; user listening and artistic acceptance remain pending. Stage 11.0 localization, Stage 11.1 responsive typography and Stage 11.2 performance acceptance are technically complete. Deployment remains Stage 12. No push, merge or deployment was performed.

## Stage 10 — Sound Design & Atmosphere

- [x] Stage 10.1 — one lazy Audio Engine with master and channel gains, streamed-loop crossfade, one-shot guards, route and chapter presets, explicit Sound Control, persisted volume, and modal/visibility lifecycle. Internal technical review complete; no production audio files are installed. See `STAGE-10-MASTER-SPEC.md`, `STAGE-10.1-REPORT.md` and `STAGE-10-AUDIO-ASSET-MANIFEST.md`.
- [x] Stage 10.2 — 18 required CC0 assets, 14 loops, four event cues, chapter and museum mixes, provenance and technical verification. See `STAGE-10.2-REPORT.md` and `AUDIO-CREDITS.md`.
- [ ] Stage 10.3 — technical mix, audio lifecycle and browser verification implemented; user headphone/speaker/mobile listening and artistic acceptance pending. See `STAGE-10.3-REPORT.md`.

## Stage 11 — Internationalization, Responsive Design & Performance

- [x] Stage 11.0 — English, Russian and Simplified Chinese resources cover 826 source strings across seven sections, including six chapters, educational material, Archive, Species Details, About, audio controls and accessibility labels. The language switch preserves live scene and route state. Targeted automated and browser checks pass; see `STAGE-11.0-REPORT.md`.
- [x] Stage 11.1 — Responsive Design & Mobile Experience: kept desktop navigation on one line, moved mobile language control to a second header row, switched to compact navigation before overlap, and polished heading, museum and scientific text across EN, RU and zh-Hans. Targeted visual and browser checks pass; see `STAGE-11.1-REPORT.md`.
- [x] Stage 11.2 — Performance Optimization & Final Acceptance: route and locale splitting, deferred offscreen imagery, smaller production artifact and deterministic browser readiness. Final technical verification: 58 Vitest, 378 Chromium/WebKit Playwright passed, two existing skips; see `STAGE-11.2-REPORT.md`.
- [x] Stage 11.3.1 — Premium Interface Redesign: rebuilt the header controls, animated sound and language panels, and expedition settings with the four supplied WebP illustrations. The responsive follow-up adds a premium side drawer, full background scroll lock, focus trap and animated exit. Three-language desktop/mobile visual review and targeted Chromium/WebKit acceptance pass; user visual acceptance is pending. See `STAGE-11.3.1-REPORT.md`.
- [x] Stage 11.4.1 — Scene 01 V2 cinematic parallax: installed the approved registered layers, built one continuous terrain, added masked waterfall motion and depth planes, and verified desktop/mobile in Chromium/WebKit. Technical acceptance complete; user visual acceptance pending. See `STAGE-11.4.1-REPORT.md`.

Stage 12 — Production Deployment follows visual acceptance of the Stage 11.3.1 interface and Stage 11.4.1 Scene 01 V2.
