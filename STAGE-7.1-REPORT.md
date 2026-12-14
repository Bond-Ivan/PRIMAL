# Stage 7.1 — Volcanic Environment & Cinematic Composition

## Implementation

Chapter 06 replaces the structural preview with eleven independent, full-resolution lossless WebP spatial layers: volcanic base, smoke, volcano, distant rocks, midground rocks, Tyrannosaurus master, Tyrannosaurus close-up, ferns, boulders, tree, and the foreground reveal rock. The supplied originals, working PNGs, 46 masks, four rigs, and final geometry/timeline references are preserved in `assets/scene-06/`. Four feather masks are baked into the alpha of the corresponding runtime textures; `assets/scene-06/README.md` records the source-to-runtime mapping and checksums.

One scroll progress drives the stateless cinematic layout. A single virtual camera positions the depth planes with stronger travel in the foreground. The smoke plume and volcano share a registered vent anchor; the animal's feet and SVG contact shadows share ground anchors. Only one animal shot is visible at a time. The close-up and full-body changes occur at progress 0.325 and 0.67 while the foreground rock fully covers the animal. Reverse scrolling uses the same mapping. Three chapter headings follow the valley, encounter, and final reveal. The chapter integrates with the existing six-chapter route and navigation.

## Asset preparation and review

The 203 archive SHA-256 entries and both provided pack validators passed in an isolated extraction. The supplied timeline validator passed 10,854 samples. The autonomous cinematic preview and control contact sheet informed desktop and mobile framing. The current app was visually reviewed at 1440×900, 768×1024, and 390×844; a title overlap on desktop was found and fixed. Browser coverage tests also exercise 1920×1080, 1600×900, 1280×720, and 1024×768.

## Verification

The Stage 7.1 unit test covers timeline determinism and cut boundaries. Browser tests cover six-chapter registration, three reversible states, mutually exclusive animal shots, rock-covered cuts, independent parallax, smoke and ground anchors, seven viewport sizes, no horizontal overflow, and reduced motion. The pixel comparison decodes screenshots and ignores at most eight edge pixels from the fixed site interface. TypeScript, ESLint, Prettier, Vitest (30 passed), the production build, and the full Playwright suite (219 passed, one pre-existing WebKit museum-touch test skipped) passed. `git diff --cached --check` passed. The build retains the existing Vite chunk-size warning.

## Remaining scope

Stage 7.1 has static textures under scroll-driven composition. Local Tyrannosaurus motion, blink, tail, breath, lava, turbulent smoke, foliage, particles, and heat distortion belong to Stage 7.2. Field Notes, Compare Scale, Journal, sound, and final museum rhythm are outside this stage. Technical completion does not assert the user's visual acceptance.
