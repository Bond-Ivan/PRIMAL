# PRIMAL — Stage 3 report

**Chapter:** The Ancient Forest · The Jurassic · Chapter 02
**Branch:** `stage-3-ancient-forest`
**Base:** accepted Stage 2 commit `5c6e71d`
**Status:** visually accepted by the user and committed locally. No push or deployment.

## Delivered

The second chapter is one 560svh desktop / 510svh mobile journey through five phases: Into the Forest (0–20%), Traces of Life (20–40%), Beyond the Leaves (40–65%), The Hidden Ecosystem (65–85%) and Above the Canopy (85–100%). These ranges are local to the chapter. The opening uses the supplied forest entrance and chapter title; footprints then bring the camera near the ground; the clearing introduces Dryosaurus and Ornitholestes; the stream introduces Glyptops and a small dragonfly; the last phase looks into the canopy. Scene 03 remains the existing prototype.

Five independent opaque panoramas are switched under a short full-coverage forest curtain at 20%, 40%, 65% and 85%. Forward and reverse scroll select exactly one panorama at a time. The section stays in normal document flow with a sticky viewport. A common camera wrapper carries the panorama, each phase's grounded animals and their contact shadows. Desktop camera scale travels from 1 to 1.19 within a phase; tablet to 1.14; mobile to 1.105. The world pointer drift reaches about 8/6 CSS px, while near foliage reaches about 43/30 px. Foreground trees, ferns, canopy, roots, rocks, macro leaf, vegetation and fallen trunk use distinct positions and scroll travel. The interface is outside the camera.

Animal cutouts do not receive independent scroll scaling or fake walk cycles. Dryosaurus and Ornitholestes appear in the clearing at different depths; Glyptops rests in the stream phase with a local contact shadow. Foreground layers cover selected lower edges. The single dragonfly cutout is held still rather than given an implausible whole-image wing cycle. Static support positions were checked in 1440×900 and 390×844 browser frames, including marker projections. These remain artistic 2.5D compositions rather than measured 3D terrain.

At rest, ferns, the macro leaf and canopy have staggered CSS wind cycles. The stream has localized flowing glints and shallow mist; a leaf region has small falling dew, while particles and a contained sunshaft move slowly. Rocks, roots, trunks and animal bodies remain rigid. Ambient effects and pointer RAF stop outside the near viewport, on a hidden tab, with a museum panel open, in Light quality, with Motion off or with reduced motion. The chapter continues through all five phases when motion is disabled, with camera movement and ambient effects removed.

## Assets and loading

The archive supplied **25 PNGs**: five panoramas, four animals, ten foreground elements, five note illustrations and one comparison silhouette. All 25 SHA-256 hashes matched `manifest.json`. Originals are kept untouched in `public/scene-02/`; WebP derivatives and note thumbnails are in `public/assets-optimized/scene-02/`. The original directory is about 55 MB; the WebP directory about 12 MB. The current phase mounts one full panorama and only its required cutouts; the next panorama is preloaded, panel images remain lazy until opened, and adjacent Field Note images are decoded ahead of navigation. The comparison WebP is cropped to the manifest's visible alpha bounds, 2103×701 px, while its 2172×724 source PNG is intact.

Every supplied asset has a role in a phase or educational panel. The dragonfly is intentionally small and static; no source file was discarded. The five horizontal panoramas are 1671–1672 px wide. At 3840 px viewport width they must be upscaled; a true 4K source would improve detail. No PDF was opened for this implementation.

## Exploration and education

Five fixed-size gold hotspots are projected from transformed animal images or the cover-cropped stream panorama: Dryosaurus hind limb, Dryosaurus head, Ornitholestes, Glyptops shell and vegetation. The mobile vegetation anchor is adjusted for portrait cropping. Reduced alpha masks prevent buttons showing through opaque foreground. Hidden points leave the tab order and cannot be pressed. Opening a point saves its note once; hovering does not. Notes remain available through the chapter's Field Notes and Journal controls even if the user skips a point.

The accepted Stage 2.7 `MuseumDialog`, illustration movement, note switching, focus trap, scroll lock, exit animation and fixed mobile controls are reused. The five approved new texts and IDs live in `src/scenes/dawn/exploration/content.ts`. Each note has its category, illustration, source links and saved state. Ornitholestes explicitly labels colour and feathering as artistic reconstruction; the tracks are not attributed to a species; Glyptops is identified as a turtle. Sources used in panels:

- NPS Dryosaurus: <https://www.nps.gov/dino/learn/nature/dryosaurus-elderae.htm>
- NHM Dryosaurus: <https://www.nhm.ac.uk/discover/dino-directory/dryosaurus.html>
- NPS Morrison Formation: <https://www.nps.gov/subjects/fossils/the-morrison-formation.htm>
- NHM Ornitholestes: <https://www.nhm.ac.uk/discover/dino-directory/ornitholestes.html>
- NPS dinosaur contemporaries: <https://www.nps.gov/dino/learn/nature/dinosaur-contemporaries.htm>
- New Mexico Geological Society Glyptops abstract: <https://nmgs.nmt.edu/meeting/abstracts/view.cfm?aid=1056>
- NHM Diplodocus: <https://www.nhm.ac.uk/discover/dippy.html>

Automated HTTP checks returned 200 for the NPS and NMGS pages and 403 for all three NHM pages. The NHM URLs therefore remain cited but their live content could not be checked by this automated request.

**Discovery Lens** is an on-demand, 1.65× circular crop of the active panorama, 180–230 CSS px on desktop and 170 px on mobile. It uses the displayed image rectangle, cover crop and current camera transform to align the enlarged region. It excludes UI and hotspots, supports pointer or touch movement and arrow keys, and closes with Escape or its button. It is offered in the footprint and stream phases; it reveals no additional mandatory finds. Raster enlargement does not invent new detail.

**Compare Scale** uses the manifest's visible silhouette bounds, a common ground line and preserved aspect ratios. Human mode shows Dryosaurus 4 m versus a 1.75 m human on 0–6 m; Diplodocus mode shows 4 m versus 26 m on 0–35 m. The explanatory ratios are approximately 2.3 and 6.5. No bus is used in Chapter 02.

**Expedition Journal** keeps the existing `primal.discovery.v1` localStorage key, version and fields. One shared external store coordinates the two simultaneously mounted chapters. Chapter 01 keeps its own 0–4 count; Chapter 02 has a 0–5 count. Nine real notes are available across the two implemented chapters, and the route still contains eight chapters. Saved notes from the other chapter appear as an additional journal group and open in the shared museum panel. Chapter completion does not fill the five notes automatically.

## Accessibility, performance and audio

Controls are semantic buttons with keyboard focus, focus restoration, Escape handling and responsive hit areas. The museum panel retains its centered mobile shell and internal scrolling. Motion off, Light quality and `prefers-reduced-motion` preserve the five-phase route and all educational panels. No backend, account, new runtime dependency, sound file or fake audio control was added. The typed future audio cue list covers forest ambience, foliage wind, water drops, stream, insect wings, distant animal ambience and canopy transition; playback remains inactive.

## Verification

- TypeScript: pass. ESLint: pass. Prettier: pass. Vitest: 9/9 pass (four test files). Playwright: 40/40 pass across Chromium and WebKit, including the existing Stage 2 regression suite. Production build: pass. Vite reports a 510.86 kB application JS chunk before gzip (169.46 kB gzip); code splitting remains a future performance option.
- The Stage 3 responsive E2E case visits all five phases at ten viewports from 320×568 to 3840×2160 and checks document overflow. It reloads after each size change so the existing Dawn ScrollTrigger can recalculate the pin. Separate tests cover reverse travel, fixed marker hit areas, mobile lens/panels, saved journal count and Motion off. Browser emulation is not a physical phone or Safari device test.
- The main panorama loaded without JavaScript errors in desktop and mobile snapshots for all five phases. The mobile clearing exposes three relevant hotspots; after anchor adjustment the mobile stream exposes both relevant hotspots.
- A compact scene contact sheet, `docs/stage-3/previews/scene-contact-1000.jpg`, was inspected. Its longest side is 1000 px and it is below 200 KB. An earlier 1000 px asset contact sheet was also inspected. No other full-resolution screenshots or videos were sent to the model.
- The 22 full-resolution acceptance PNGs and ten WebM recordings were saved locally and checked for file presence and valid duration. The videos were not visually reviewed frame by frame because of the two-contact-sheet context limit. Browser automation covered their interactions and the ten recorded actions completed without script errors.
- The supplied PDF atlas, source ZIP contents as images, and full-size images were not opened in model context. The archive was extracted and hash checked locally.

## Local acceptance material

Open the local site at [The Ancient Forest](http://127.0.0.1:4173/#the-ancient-forest) while the local Vite server is running.

Screenshots: [desktop phases 0–4](docs/stage-3/acceptance/desktop-phase-0.png), [mobile phases 0–4](docs/stage-3/acceptance/mobile-phase-0.png), [Field Notes](docs/stage-3/acceptance/desktop-note-1.png), [Human comparison](docs/stage-3/acceptance/desktop-compare-human.png), [Diplodocus comparison](docs/stage-3/acceptance/desktop-compare-diplodocus.png), [Discovery Lens](docs/stage-3/acceptance/desktop-lens.png), [Expedition Journal](docs/stage-3/acceptance/desktop-journal.png), [mobile museum panel](docs/stage-3/acceptance/mobile-note.png). The numbered phase and note variants are in the same directory.

Videos: [desktop passage](docs/stage-3/acceptance/desktop-passage.webm), [mobile passage](docs/stage-3/acceptance/mobile-passage.webm), [ambient at rest](docs/stage-3/acceptance/ambient-at-rest.webm), [mouse parallax](docs/stage-3/acceptance/mouse-parallax.webm), [Discovery Lens](docs/stage-3/acceptance/discovery-lens.webm), [Field Notes](docs/stage-3/acceptance/field-notes.webm), [Compare Scale](docs/stage-3/acceptance/compare-scale.webm), [Expedition Journal](docs/stage-3/acceptance/expedition-journal.webm), [reverse passage](docs/stage-3/acceptance/reverse-passage.webm), [Dawn to Forest](docs/stage-3/acceptance/dawn-to-forest.webm).

The first chapter's graphics, camera keyframes, lighting and animal positions were not changed. The only Scene 01 code change filters its journal counter to the four Chapter 01 note IDs after the shared store gained five Chapter 02 IDs. The shared museum components were expanded through optional chapter data; Chapter 01 keeps its defaults.

## Source project handoff

macOS denies terminal enumeration of the original Documents project directory. Finder copied the staged Stage 3 files into that directory. A fresh Finder copy of the original project was then checked independently: branch `stage-3-ancient-forest`, base commit `5c6e71d`, no Stage 3 commit, `git diff --check` clean, and SHA-256 equality for all 130 changed or new delivery files against the tested working copy. The original project's `.git` was preserved. The copied project also passed the Prettier gate.
