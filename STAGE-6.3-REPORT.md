# Stage 6.3 — Cinematic Flow & Museum Experience

## Checkpoint and scope

- Actual project: `/Users/ruabaie/Desktop/primal-before-humanity-stage-3.2`; branch `stage-6-into-the-depths`; stable starting HEAD `5dadb9a363b84815daa757761fb30db36ed12882` (Stage 6.2). The other Desktop `primal-before-humanity` repository is an older Stage 3 branch; the Documents output folder has no Git metadata and is not the active project.
- Existing Stage 6.3 working changes were kept and completed without resetting the branch. Stage 6.1's two views and camera scroll range, Stage 6.2's mesh, tail/four-fin motion, caustics, fish, light and particles were retained. Source PNGs and the supplied rig JSON were not edited.
- Chapter 05 is still one sticky section, `05 / 06`, with The Ancient Ocean and Leviathan. The approach remains a transition inside it. Chapter 06 remains a preview; Stage 6.4, audio, new raster art, deployment, push and merge are outside this checkpoint.

## Seven discoveries and evidence

| ID              | Museum title                 | Main evidence                                    |
| --------------- | ---------------------------- | ------------------------------------------------ |
| `s05-jaws`      | Jaws of a marine predator    | Street & Caldwell (2017); Bestwick et al. (2023) |
| `s05-teeth`     | Clues held in the teeth      | Bestwick et al. (2023)                           |
| `s05-flippers`  | Limbs remade for water       | Lindgren et al. (2013); Lindgren et al. (2010)   |
| `s05-tail`      | The tail that drove the swim | Lindgren et al. (2013); Lindgren et al. (2010)   |
| `s05-breathing` | Air beneath the waves        | Lindgren et al. (2010)                           |
| `s05-scale`     | Measure the leviathan        | Bestwick et al. (2023); Fischer et al. (2025)    |
| `s05-ocean`     | A sea of many hunters        | Bestwick et al. (2023); Lindgren et al. (2013)   |

Each English note has a short summary, substantial body text, a scientific qualification and linked sources. The scene animal is explicitly illustrative, not identified as a species. No bite force, swimming speed, dive duration, mass or life span is invented. The teeth note distinguishes measured microwear from dietary reconstruction; the tail and flipper notes qualify evidence from particular fossils. The scale note treats ten metres as a conservative guide, not a measurement of the displayed animal.

Sources were checked against publisher pages or Crossref metadata and abstracts:

- Street & Caldwell, _Geological Magazine_, rediagnosis of `Mosasaurus hoffmannii`: https://doi.org/10.1017/S0016756816000236
- Bestwick et al., _Scientific Reports_ (2023), three-dimensional dental microwear in five type-Maastrichtian mosasaur species; the paper describes large `M. hoffmanni` and `P. saturator` as approximately over 10 m: https://www.nature.com/articles/s41598-023-42369-7
- Lindgren et al., _Nature Communications_ (2013), preserved flipper soft tissue and bilobed tail fin in a Jordanian mosasaur: https://www.nature.com/articles/ncomms3423
- Lindgren et al., _PLOS ONE_ (2010), exceptional `Platecarpus` fossil and aquatic adaptations: https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0011998
- Fischer et al., _Biology Letters_ (2025), body-length predictors for tail-propelled Mesozoic marine reptiles and clade-dependent methods: https://doi.org/10.1098/rsbl.2025.0374

## Anatomical projection and interaction

Five source landmarks on the 2172 × 724 master image are `s05-jaws (570,276)`, `s05-teeth (240,350)`, `s05-flippers (1130,570)`, `s05-tail (2030,130)` and `s05-breathing (875,210)`. The ecosystem marker belongs to the first ocean view and is placed in open water, not on the distant animal.

The renderer exposes the existing rig's `projectSourcePoint` after each draw. It projects the source coordinates onto the current 2396 × 1076 mesh pose and includes the +112/+176 source offset exactly once. `OceanHotspots` then maps rig coordinates through the displayed Canvas rectangle, which already carries the animal, world and camera transforms. When the mesh is inactive, the master image rectangle provides static source projection. All buttons keep a 48 CSS px hit area. The visible-marker gate checks the actual research state, viewport margins and opaque foreground rocks. A dense phone layout hides the teeth point; every note remains reachable through the mobile Field Notes list.

The initial implementation exposed a DOM button as enabled while its React props still contained `disabled`, suppressing synthetic click handlers. Removing that initial prop fixed real mouse and keyboard activation; per-frame DOM visibility still controls disabled and tab order. The Chapter 05 dialog is raised over the fixed header while open, making the close button clickable. Closing restores focus and scroll, with scroll restoration following focus to avoid a WebKit movement. Mouse clicks do not force unnecessary marker focus; keyboard focus and Enter/Escape remain supported.

Hover, focus or an open panel blends the mesh toward a steadier stroke and reduces idle camera travel. Natural water, fish and light continue forward. Closing the panel returns to the same research state. No new animation loop, timeline, WebGL context or independent marker-motion model was added.

## Shared museum and scale

`Explore the Depths`, Field Notes, Compare Scale and Expedition Journal reuse `ExplorationActions`, `ExplorationPanels` and `MuseumDialog`. The seven IDs extend `primal.discovery.v1`; the storage key and schema remain unchanged. The chapter counter is seven, repeat opening does not add another discovery, and saved notes survive reload. Previously accepted chapters keep their IDs and progress.

`OceanScaleComparison` uses a dedicated SVG side profile because the perspective scene image cannot serve as a metric profile. Its 1000 source units are scaled to exactly 10 SVG metre units; the reused 1.75 m human silhouette and both figures share one horizontal/vertical metre coordinate system and ground line. The profile includes skull, open jaws, teeth, torso, four visible flippers and tail fin. It is explicitly labelled an anatomical illustration and a conservative guide. The metric ruler extends to 12 m. Source links are separated and wrap on narrow screens.

## Cinematic flow and checks

The accepted Ancient Ocean → Leviathan sample, section height and camera reveal remain unchanged. The existing Chapter 04 → 05 and Chapter 05 → 06 handoff tests, reverse scroll tests and responsive chapter checks remain part of the full browser suite. Visual inspection of the live 1440 × 900 and 390 × 844 Leviathan frames found the animal fully visible, all five desktop markers on recognisable anatomy, four uncluttered phone markers, readable chapter copy and an unobstructed bottom museum row. Compare Scale was inspected at both sizes; the full profile, human and shared ruler are visible. The mobile panel scrolls its explanatory text and sources above a fixed return action. A compact 844 × 390 landscape frame keeps three visible anatomy markers and routes the remaining notes through Field Notes. Browser emulation is not a physical-device inspection.

New Playwright tests use actual pointer clicks, a keyboard Enter/Escape path and a touch tap, not DOM presence alone. Chromium and WebKit checks cover all five anatomy notes, the ecosystem note, Field Notes, Compare Scale, Journal, repeat opening, reload persistence, Inspection Mode, Motion off/Light, viewport bounds at 11 sizes, and 0°–360° mesh poses at 45° intervals. The sampled marker projection differs from the live rig calculation by under 2 CSS px at the three sampled head/flipper/tail landmarks. Reduced-motion, high-DPR and full-scene chapter transitions are covered by existing Stage 6.1–6.2 tests.

At a stable Leviathan camera, 1440 × 900, DPR 1, Full quality, a five-second headless sample measured Chromium 60.2 RAF/s, p95 16.8 ms, 30 rig and 30.2 atmosphere draws/s; WebKit 60.4 RAF/s, p95 19 ms, 26.6 rig and 26.6 atmosphere draws/s. Both samples observed zero long tasks and three Canvas nodes. Stage 6.2's same-size Chromium baseline was 60 RAF/s, p95 16.8 ms and about 30 rig/effect draws/s. These are local observations, not guaranteed device frame rates.

## Technical verification and limits

- New Stage 6.3 Playwright tests: 14/14 Chromium and WebKit; the formerly timing-sensitive WebKit hover case also passed six repeated runs after its test waited for a settled scroll position.
- Full Playwright suite: 196/196 across Chromium and WebKit after the final test update. The preceding full run had one WebKit hover timing failure in 194 tests; the final run is green.
- Stage 6.1–6.2 focused Chromium checks: 10/10.
- TypeScript, ESLint, Prettier, 28/28 Vitest tests, production build and Git diff --check: passed. Vite retains its existing advisory for a JavaScript chunk over 500 kB.
- The original images and mesh assets remain byte-for-byte from Stage 6.2. The local Vite process on port 4177 has its current working directory at the actual Desktop project, not the older repository.

The profile is an explanatory illustration rather than a species-level reconstruction. Physical mobile hardware, external-user acceptance and Stage 6.4 polish remain outstanding. The existing large JavaScript chunk build advisory is retained.

Changed implementation files: `Scene05IntoTheDepths.tsx`, `OceanHotspots.tsx`, `OceanScaleComparison.tsx`, `Ocean.module.scss`, `mosasaurRenderer.ts`, and shared `ExplorationActions.tsx`, `ExplorationPanels.tsx`, `InteractiveIllustration.tsx`, `assets.ts`, `content.ts`. Checks: `tests/e2e/ocean-museum.spec.ts`, `tests/exploration.test.ts`. Documentation: this report, `STAGE-6-MASTER-SPEC.md`, `PROGRESS.md`, `ROADMAP.md`, `ARCHITECTURE.md`, `ANIMATION-ARCHITECTURE.md`.
