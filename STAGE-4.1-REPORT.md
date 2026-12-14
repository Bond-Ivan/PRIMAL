# PRIMAL — Stage 4.1 report

**Status:** Implemented and internally verified. User visual acceptance is planned for Stage 4.6.

## Starting point and source integrity

The accepted Stage 3 was initially uncommitted on `stage-3-ancient-forest`. It passed TypeScript, ESLint, Prettier, 9 Vitest tests, 52 Chromium/WebKit Playwright tests and a production build, then was committed locally before `stage-4-masters-of-the-sky` was created. The prior two chapters and the removed flying-leaves decision are preserved.

`PRIMAL_Stage4_Clean_Assets.zip` passed archive integrity. Its manifest SHA-256 values match all 18 originals and all 18 cleaned PNGs. The 11 waterfall mask PNGs are present; their coordinate space is 2172×724. The source library is stored in `assets/scene-03/`, with untouched originals apart from filesystem copy. No audit JPEG or wingbeat video is used as a site asset.

## Composition

Eight independently positioned active layers, back to front: sky base, far clouds, far mountains, waterfall cliffs, mid clouds, near clouds, left rock, right rock. The landscape and the interface use separate stacking contexts. The sky covers the viewport with 3% overscan. At 1440px width the mountain and cliff images span 118% of the viewport, centered with 9% horizontal overscan. The mountain image sits 9% above the bottom; the cliffs descend 10% beyond it. Foreground rocks sit beyond the left/right edges with bottom overscan. The clouds retain soft alpha and restrained opacity; neither duplicates the landscape.

Desktop framing at 1440×900 shows the light opening, mountain ridge, several waterfalls and asymmetric foreground rocks. At widths above 1900px, mountain/cliff widths reduce to 112%/114% and rocks to 35%, preserving the flight corridor. Tablet widths 701–1100px use 153–154% terrain width and wider edge rocks. Portrait widths at most 700px use a 235–238% terrain crop centered over the waterfalls; the rocks move inward while leaving the center open. A shorter portrait height reduces title size. No layer is stretched out of proportion.

The Stage 4.2 planning envelope in `skyConfig.ts` ranges from ±8px for the base sky to ±110px for foreground rocks horizontally; vertical envelopes are 5–35px before responsive reduction. These are metadata only. Stage 4.1 contains no moving cloud, water, camera, rain, lightning or pterosaur. Future water Canvas should align to the cliff image's 2172×724 coordinates and use the ten individual or combined masks. The masks have been preserved but are not rendered or tuned against motion yet. The future animal world can be inserted between mid and near clouds without reordering the existing terrain.

All eight active WebP derivatives preserve source pixel dimensions and alpha. Their combined size is 2,584,152 bytes; hashes and source links are in `public/assets-optimized/scene-03/manifest.json`. The cleaned PNGs remain separate from unchanged originals. The chapter predecodes the eight resources near the viewport and mounts the world together. Motion off, Light quality and reduced-motion settings require no alternate geometry at this static stage. Light quality leaves these static images at full brightness because Chapter 03 has no costly effects to reduce yet.

## Visual and technical verification

Desktop 1440×900, tablet 768×1024, mobile 320×568 and 390×844, and 3840×2160 Chromium frames were reviewed through JPEG previews no wider than 800px. They show a continuous sky/cliff composition, visible waterfalls, foreground rocks, a readable title and no hard image seam or horizontal overflow. A temporary diagnostic frame with alternating maximum horizontal and vertical layer offsets did not reveal clipped edges. Full-resolution final screenshots stay local in `docs/stage-4.1/`; temporary diagnostic and outdated frames are excluded from the commit. The provided audit composition was used only as a visual reference; its pterosaur is absent from the implemented scene.

Automated checks: TypeScript, ESLint, Prettier, 9 Vitest tests and production build passed. Full Playwright passed 56/56 in Chromium and WebKit with four workers. An earlier seven-worker run had 55/56 pass; the one older museum test missed its initial scroll threshold under load, then passed alone and in the full four-worker run. Stage 4's own four Playwright checks passed again after the Light quality adjustment, covering all ten target viewport sizes, direct hash navigation, adjacent chapters, reload, image loading, console errors, Motion off and Light quality. `git diff --check` passed. Browser emulation is not a physical phone or Safari device check. Source image resolution is 1672–2172px wide, so 3840px displays upscale the material; no artificial source upscaling was performed. Static layout reserves space for future motion but its final extreme motion envelope will need verification during Stage 4.2.

## Changed areas

`.prettierignore`, `src/config/scenes.ts`, `src/scenes/Scene03MastersOfTheSky.tsx`, `src/scenes/sky/`, `assets/scene-03/`, `public/assets-optimized/scene-03/`, `tests/scenes.test.ts`, `tests/e2e/sky.spec.ts`, `PROGRESS.md`, `ROADMAP.md`, `ARCHITECTURE.md`, `ANIMATION-ARCHITECTURE.md`, `STAGE-4-MASTER-SPEC.md`, this report and local screenshots. Chapter 01/02 implementation files were not changed.
