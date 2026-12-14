# Stage 7.3 — Cinematic Flow & Museum Experience

## Scope and scene

Chapter 06 remains one 400svh scroll scene, with the existing reversible cuts at 0.325 and 0.67. The Stage 7.2.1 pointer parallax and terrain-locked midground, the Stage 7.2 local animation and the covered shot changes are unchanged. Museum controls emerge at progress 0.87, after the full-body reveal. The close encounter shows at most three head markers between progress 0.49 and 0.54. The final shot shows seven anatomical markers where visible; the ecological note is reached through the Field Notes list. No additional scroll phase, controller, independent animation loop, sound or Flying Leaves was added.

## Discoveries and source art

Eight Chapter 06 notes are integrated with the common Field Notes, Compare Scale and Expedition Journal components: Skull & Bite; Teeth & Feeding; Vision & Senses; Forelimbs; Powerful Hindlimbs; Tail & Balance; Skin & Scales; Hunting & Ancient World. Each has its own WebP crop from the approved high-resolution working textures. Skull, teeth and vision use `s06-trex-closeup.png`; forelimbs, hindlimbs, tail and skin use `s06-trex-master.png`; the ecological card uses `s06-volcanic-base.png`. The masters remain unmodified. The shared illustration interaction provides restrained zoom on the original-resolution note crops and changes source with Next/Previous.

Scientific links are stored with the eight notes in `src/scenes/dawn/exploration/content.ts`. Principal sources are Natural History Museum Tyrannosaurus, American Museum of Natural History Tyrannosaurus, Field Museum SUE, Gignac & Erickson (2017) on bite biomechanics, Stevens (2006) on binocular field geometry, Persons & Currie (2011) on tail muscle, Bell et al. (2017) on skin impressions, Cullen et al. (2023) on facial soft tissues, and DePalma et al. (2013) on a healed hadrosaur injury. Estimated biomechanical values, uncertain functions and visual reconstructions are labelled as such. The volcanic eruption and the animal's colour are artistic choices.

The DePalma article URL returned HTTP 200 during verification. The Natural History Museum URL returned a Cloudflare challenge (HTTP 403) to a command-line request, so direct automated reachability could not be confirmed there; its URL and cited facts follow the supplied museum reference.

## Hotspot registration

The seven full-body source coordinates, in approved 2106 × 1014 texture pixels, are `(330,245)`, `(270,352)`, `(429,194)`, `(920,495)`, `(1240,645)`, `(1560,300)` and `(900,190)` in note order. Close-up skull, teeth and eye coordinates in its own 1736 × 1021 texture are `(530,310)`, `(420,470)` and `(690,226)`. These were checked against the source art and live composition.

`KingRenderer.project()` samples `projectSourcePoint` using the positions of the mesh just drawn, then applies that shot's current layout rectangle in CSS pixels. The same scene RAF updates the markers immediately after rendering, so pointer travel, breathing, camera movement and resizing share the visible animal's transform. The static fallback uses the original texture rectangle. Alpha samples of the actual reveal rock, foreground ferns, boulders and tree hide covered markers. Viewport edges, phase changes and a reduced mobile marker set also hide markers; hidden buttons are removed from pointer and keyboard interaction. The source-to-screen transform is applied once.

## Compare Scale and persistence

Compare Scale uses the approved 2074 × 982 profile, separate from the cinematic animal shots. At alpha ≥ 128 the visible bounds are `[94,200,1982,868]`, so 1888 visible pixels represent 12.0 m: **157.333 source pixels per metre**. The complete PNG canvas is placed using those inset bounds without stretching. The existing 123 × 708 human silhouette is drawn at 1.75 m on the same SVG metre grid, and both visible feet share one baseline. This is a representative adult comparison, not an exact measurement of the illustrated animal.

The common `primal.discovery.v1` key persists all Chapter 06 discoveries and explored chapter 6 while retaining previous IDs. A note is saved only when opened; repeat openings remain unique. Journal totals and other-chapter saved notes use the shared registry. The existing MuseumDialog supplies body overflow, Lenis scroll prevention, focus containment, Escape close and focus restoration. Chapter scroll is paused while a panel is open and restored to the captured position on close.

## Verification

Chrome and WebKit interaction checks cover the hotspot click, eight note images and bidirectional navigation, modal wheel scrolling with a stationary background, Escape close, journal persistence after reload, the scale geometry, and viewport sizes 1920×1080, 1600×900, 1440×900, 1280×720, 1024×768, 768×1024 and 390×844. Manual Chrome review of the full-body shot and comparison checked marker anatomy, artwork, panel placement and the shared ground line. Automated unit, browser, formatting, lint, typecheck and build results are recorded at the local checkpoint. The first browser run exposed a React `disabled` prop on new marker buttons that suppressed real clicks; it was removed. A second test run used actual mouse movement and clicking to avoid Playwright's automatic scrolling of a sticky child.

Final checks: TypeScript, ESLint, Prettier, 39/39 Vitest tests, production build and `git diff --check` passed. The complete Playwright rerun with three workers passed 232 tests; two browser-gated WebKit tests were skipped as designed. The initial seven-worker run had one timeout in a pre-existing six-chapter navigation test; it passed alone in 2.3 seconds and in the complete three-worker rerun. The Vite server in the active Desktop repository responded with HTTP 200 on port 4177.

Final visual inspection at all seven requested viewport sizes found no horizontal overflow, seven visible full-body markers on desktop/tablet and three on mobile. It also exposed a Chapter 06 modal close button hidden behind the fixed site header on small screens. Raising the scene's stacking layer only while its museum panel is open fixed the obstruction; the close button is now visible and clickable. All six targeted Chrome/WebKit museum tests passed after that correction, including actual close-button clicks across seven sizes.

The forest Discovery Lens is tied to a static panorama and is not mounted over the deforming Tyrannosaurus mesh. Chapter 06 uses the shared full-resolution Field Note illustration zoom for close examination. User visual acceptance remains pending.

Stage 7.4 and later archive, sound and deployment work have not begun.
