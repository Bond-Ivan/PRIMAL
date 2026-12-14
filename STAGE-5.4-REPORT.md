# PRIMAL — Stage 5.4 report

## Status and starting point

Stage 5.4, Split-Level Descent & Museum Experience, is implemented in `stage-5-river-of-armor` after the locally accepted Stage 5.3.1 checkpoint (`1827658`). Chapter 04 remains one logical sticky scene and awaits Stage 5.5 final acceptance. Chapters 01–03, the existing river and crocodilian art, the global eight-chapter navigation and the established discovery storage key remain in place. No push or deployment was performed.

## Source art and registration

The unchanged Stage 5 working pack in `assets/scene-04/` supplied the 1671×941 `s04-split-above-water-plate.png`, transparent `s04-split-underwater-layer.png`, and underwater, waterline-band and caustics grayscale masks. `scripts/prepare-stage5-assets.py` verifies source SHA-256 values, produces two WebP plates and copies the three masks into `public/assets-optimized/scene-04/`, and records their hashes in the runtime manifest. The five new runtime files total approximately 490 KiB. The static clean prototype and audit references were used only as composition guides; they are not runtime overlays. Original PNGs and masks were not edited.

The underwater source has a transparent upper region and only approximate geometric agreement with the above-water plate. The renderer conservatively chooses the lower of the source alpha and grayscale-mask boundary for each source column. The limited wave amplitude and one shared cover rectangle avoid transparent gaps and a second waterline. A narrow optical band hides the source transition without an opaque horizontal stripe.

## One chapter and the descent

`Scene04RiverOfArmor` retains one `#river-of-armor` section, one sticky viewport, one chapter title and one global navigation entry. The former 480svh desktop / 460svh mobile journey occupies approximately the first 69% of the extended 650svh desktop / 620svh mobile section, preserving the physical pace of the accepted earlier shots. The existing river sampler receives legacy 0–56%; the river-to-crocodilian handoff covers legacy 42–54%; crocodilian progress begins at legacy 52%. The split-level phase begins at chapter 65.5%, finishes its soft in-viewport handoff by 70.5%, and remains available until 100%. Copy transitions through Approaching the Surface at 70.5%, Between Two Worlds at 79% and Beneath the Surface at 93%. Reverse scroll restores the earlier frames. No second pin or separate global chapter was added.

The split uses an independent registered world with scroll-controlled scale and vertical descent, bounded pointer response and small idle movement. The desktop/tablet views keep the water surface near the central visual region; mobile retains both environments and the lower controls without horizontal overflow. The final state shows more riverbed, but remains a freshwater river view rather than the future marine chapter. Fish are baked into the source art and are intentionally not given an inaccurate separate swim rig.

## Water, light and atmosphere

`SplitLevelEpisode` reuses the chapter nature clock. Two DOM plates always form the visible scene, while `splitWaterRuntime` draws only transparent effects above them. Per-column waves keep moving while scroll is stationary; reversing scroll does not reverse natural time. A restrained underwater gradient and warm radial glow supplement the source light. Slowly moving caustic strokes are clipped by the registered caustics mask, leaving rigid stone shapes in the source plate. Sparse suspended particles and small rising bubbles occupy the submerged region. The source plate already includes fish, plants and broad light rays, so these are not duplicated as separate large overlays.

Full quality caps split drawing near 30 updates/s and 1600px internal width; Light caps near 20 updates/s and 1080px with fewer strands and particles. Motion off and reduced motion retain a static split-level frame. Active drawing stops outside the split phase or when the tab/chapter is inactive; the Canvas dimensions are released on cleanup. The existing river and crocodilian water remain their earlier registered WebGL effects; this new split renderer uses Canvas 2D and does not claim physical fluid simulation.

## Museum experience and scientific scope

Ten Chapter 04 discoveries extend the existing `primal.discovery.v1` store: brow horns, cranial frill, beak/diet, Triceratops scale, crocodilian eyes, skull/jaws, teeth, protective scales, crocodilian scale and freshwater ecosystem. `RiverHotspots` projects opaque-image anchors from the actual live image rectangle for the near Triceratops (three points), surface crocodilian (three), jaws close view (four) and split riverbed (one). The mobile lower panel supplies a text discovery list when a visual point is out of view. Field Notes, Compare Scale and Expedition Journal reuse the common modal and saved-progress system. The scale panel uses a shared metre ruler with illustrative ≈9 m Triceratops and ≈10 m Deinosuchus references plus a 1.75 m human; it explicitly does not measure the pictured animals from pixels or identify the pictured crocodilian as Deinosuchus.

Content links to the Natural History Museum Triceratops directory, Erickson et al. in PLOS ONE (`10.1371/journal.pone.0031781`), Cossette and Brochu in the Journal of Vertebrate Paleontology (`10.1080/02724634.2020.1767638`), and Britannica crocodilian/freshwater overview pages. The PLOS article returned HTTP 200 in this environment; the other publisher pages were restricted by the available proxy (403/000), so their live page text was not independently checked during this pass. Numerical comparisons are marked approximate, and the river scene is explicitly an artistic ecological reconstruction, not proof that every illustrated species coexisted at one site.

## Visual and performance review

Browser emulation was inspected at 1440×900 desktop, 768×1024 tablet and 390×844 mobile using individual JPEGs reduced to 800px or less. The open-jaws copy no longer overlaps the museum controls. The split view shows forest, water surface, fish, stones and a masked caustic region simultaneously. Tested views reported no horizontal overflow. At desktop 84% progress the Canvas source-space waterline metric was approximately 0.609 of its local height; the registered group transform places the visible boundary near the middle of the viewport. No empty strip or duplicated animal was seen. These are emulator observations, not physical device certification.

The mobile Compare Scale panel was checked separately: its selected indicator now follows the crocodilian or Triceratops subject shown in the chart, the body remains scrollable above the fixed footer, and the 390px viewport has no horizontal overflow. A 0.3% tablet-only adjustment to the Chapter 01 giant prevents a WebKit subpixel edge overflow without changing its accepted composition.

Headless Chrome at 1440×900, split progress 84%: over 120 `requestAnimationFrame` samples, median/p95 callback interval was 33.3/33.4 ms for Full and 33.3/33.4 ms for Light, with no observed long-task entries. The split Canvas recorded 70 draws in Full and 60 in Light during those samples; internal sizes were 1440×900 and 1037×648 respectively. The DOM held one split Canvas and two prior river-water canvases. This software-driven headless result is not a claim of 60 FPS on hardware; actual frame pacing depends on device and browser.

At a stationary 84% scroll position, a separate two-frame Canvas comparison 1.8 seconds apart recorded 38 new draws and a mean RGB change of 0.74 across 16,200 sampled pixels inside the caustics mask. The registered source stones remain static image pixels; the small measured change is the intended restrained light/particle animation, not a drifting riverbed.

## Verification and remaining scope

- TypeScript: passed.
- ESLint: passed.
- Prettier: passed.
- Vitest: 24/24 passed.
- Playwright: full Chromium suite 69/69 passed. An initial parallel WebKit run exposed one 1px tablet overflow and two timing-sensitive animation comparisons; the tablet figure was shifted 0.3% and the comparisons were stabilized without changing their thresholds. The subsequent sequential WebKit suite passed 69/69. After the final split Canvas lifecycle fix, the split-level file passed 6/6 across both browsers, including return to Chapter 04 with Motion off. The two earlier river-water comparisons also passed targeted WebKit reruns.
- Production build: passed; Vite reported the existing JavaScript chunk-size advisory (634.35 kB minified, 210.98 kB gzip).
- `git diff --check`: passed. Source asset manifest: 43/43 SHA-256 matches; runtime manifest: 20/20 matches. Changed text files: no secret-pattern matches or temporary untracked files.

Stage 5.5 remains the planned final visual acceptance and any later polish. The prepared plates are only approximately co-registered; the camera descent and waterline motion intentionally remain modest. The future Into the Depths marine chapter has not been started.

## Post-review display correction — 8 December 2026

The user reported an almost black split scene at `localhost:4175`, with copy and waterline still visible. The opaque Canvas had been painting full-frame copies of the two plates above the already loaded DOM images. Its full-frame output could therefore hide the scene when image drawing failed in the browser. The Canvas now requests alpha and renders only waterline, light, haze and particle effects; the DOM plates remain visible even if the Canvas is empty or unavailable. The narrow Canvas image-strip refraction was removed with the full-frame image draws. The freshwater Field Note now composites the same above-water plate and transparent underwater layer as one illustration, including a shared pointer transform.

The chapter was checked in order from River of Armor through Giants, Silent Waters, crocodilian eyes, predator, approach and jaws, then Approaching the Surface, Between Two Worlds and Beneath the Surface. Reverse scrolling restored the earlier beats. Chromium and WebKit targeted Playwright checks passed 8/8, including the mobile Motion off lifecycle, loaded DOM plates, a transparent upper Canvas pixel and the fallback when a Canvas mask cannot load. Reduced JPEG inspections at 1440×900 desktop and 390×844 mobile showed the full scene; the handoff, final frame and settled Field Note showed no black cover. TypeScript, ESLint, Prettier, Vitest 24/24, production build and `git diff --check` passed. The existing Vite server on port 4175 serves this working copy. No push or deployment was performed.

## Changed areas

Runtime derivatives and preparation: `scripts/prepare-stage5-assets.py`, `public/assets-optimized/scene-04/`. Chapter control and split: `Scene04RiverOfArmor.tsx`, `src/scenes/river/{riverChapterTimeline,SplitLevelEpisode,splitWaterRuntime,SplitLevel.module,River.module}`. Museum: `RiverHotspots.tsx`, `RiverScaleComparison.tsx`, shared exploration content/assets/actions/panels. Regression coverage: four existing river E2E files plus `tests/e2e/river-split.spec.ts`. Documentation: this report, `STAGE-5-MASTER-SPEC.md`, `PROGRESS.md`, `ROADMAP.md`, `ARCHITECTURE.md`, `ANIMATION-ARCHITECTURE.md`.
