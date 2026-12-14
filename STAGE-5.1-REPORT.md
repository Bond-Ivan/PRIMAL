# Stage 5.1 — River Environment & Composition

**Status:** implemented and internally verified; awaiting user visual acceptance. **Branch:** `stage-5-river-of-armor`. **Working directory:** `/Users/ruabaie/Desktop/primal-before-humanity-stage-3.2`.

## Baseline and source integrity

The work began from accepted Stage 4 commit `8da810f` plus the already completed pterosaur correction. That correction was first saved as local commit `237302b` on `stage-4-masters-of-the-sky`; Stage 5 then branched from it. Chapter 04 was a Stage 1 `SceneContainer` placeholder. The supplied 70 MB archive was found at `/Users/ruabaie/Downloads/PRIMAL_Stage5_Working_Assets.zip`. ZIP integrity passed. All 11 original and 32 other manifest entries matched SHA-256 before and after extraction (43/43). No original was modified. Five diagnostic audit JPGs were excluded from the repository; the archive still contains them.

The source library is `assets/scene-04/`: eleven originals, 18 working images, ten masks, four references, README and manifest. Six active Stage 5.1 WebP derivatives and three unchanged masks, totaling about 2.9 MB, are under `public/assets-optimized/scene-04/`. The optimized manifest records each derivative hash. Only the first two phase resources load in the browser; crocodilian and split-level assets stay outside runtime. The optional cycad remains in the source library but is not active because its tested root placement appeared to stand in the river and duplicated the base plate's tree framing.

## Composition and registration

| Plane                            | Source / role                                         | Order | Pointer X/Y envelope (CSS px) | Scroll X/Y (CSS px) |
| -------------------------------- | ----------------------------------------------------- | ----: | ----------------------------: | ------------------: |
| Base Environment + Water Surface | `s04-river-base.webp`, river mask                     |     1 |                        11 / 7 |               0 / 0 |
| Far Triceratops                  | `s04-triceratops-far-wet.webp`, far reflection mask   |    12 |                       30 / 16 |            −10 / 10 |
| Near Triceratops                 | `s04-triceratops-near-wet.webp`, near reflection mask |    19 |                       54 / 30 |             15 / 20 |
| Foreground Rocks                 | `s04-foreground-rocks.webp`                           |    28 |                       88 / 39 |            −33 / 48 |
| Foreground Vegetation Left       | `s04-vegetation-left.webp`                            |    32 |                      112 / 51 |            −72 / 26 |
| Foreground Vegetation Right      | `s04-vegetation-right.webp`                           |    33 |                      118 / 49 |             76 / 23 |

The base and both animals retain their native 1672×941 coordinate space in matching cover frames. The near animal's manifest alpha box is `(109,23)–(1672,941)`; the far animal's is `(0,141)–(543,844)`. Their masks are sibling images in the same transformed frame, so viewport crop, pointer, scroll and camera changes cannot move a mask independently of its source. Both wet cutouts contain their own water contact and baked reflection; no body variant or second reflection is stacked. A global camera overscan of 1.085–1.11 and up to 20px upward travel lowers the observer toward the river. Each plane has separate responsive layout, scroll, pointer and idle wrappers; React state changes only at the phase boundary, while the scene uses one gated frame loop.

On desktop the near animal is placed at `translate(12vw, 4svh) scale(.86)` to keep its horns and beak visible while leaving river and far animal in frame. Tablet portrait uses `translate(12vw, 8svh) scale(.70)` for the near animal and `translate(16vw, −8svh) scale(.83)` for the far animal. Mobile uses `translate(12vw, 9svh) scale(.66)` near and `translate(40svh, −8svh) scale(.82)` far; at ≤360px the far animal sits lower at `+3svh` and scale `.72` to clear the heading. The foreground cutouts are anchored outside the viewport edges with overscan; on narrow screens they become peripheral framing rather than blocking the animals. The base plate already contains large trees and rocks; no incompatible duplicate trunk or floating prop remains.

## Two reversible phases

**River Approach (0–32% local scroll):** the former placeholder is replaced by a low camera river plate with warm light, wet stones and deep vegetation. It presents `THE CRETACEOUS / CHAPTER 04`, `River of Armor` and the supplied short description. The camera descends gently, foreground plants part and the far animal begins appearing before the near animal. The opening is deliberately short.

**Triceratops at the Water (32–100%):** the title changes to `Giants at the Water`. The far animal emerges first, the near animal follows through independent occlusion and a gradual reveal, and both settle into the river observation composition by 56% progress. The near head, horns, frill, beak and forelegs remain readable; its water patch travels with it. The farther animal is smaller, lower contrast and less responsive to the pointer. Animals have no skeletal rig, cyclic scaling or independent foot movement. The Stage 4 wing cover reveals the new base without a blank frame; reverse scroll restores both chapters. The global chapter counter remains `04 / 08`.

The river mask and both reflection masks are registered but hidden; Stage 5.1 does not claim dynamic water. The base's sunlight and mist are photographic. No rain, lightning, leaves, additional soundtrack, crocodilian, underwater scene or museum content was added. Motion off and reduced motion retain both phases and all images with static transforms. Light quality keeps the six key planes and reduces idle drift.

## Visual review and limits

The base, reference, wet animal cutouts and foreground props were inspected only as JPEGs no wider than 800px. Browser frames were checked at 1440×900, 768×1024, 390×844 and 320×568. The first pass exposed a cycad rooted in water, oversized tablet animal and title overlap; those were corrected before final checks. The second pass kept the water visible, separated near/far depth and preserved both animals on portrait layouts. Desktop, tablet and phone frames show no white rectangle, duplicate body or obvious foreground crop edge. Browser emulation is not a physical-device test. The wet water patches and masks are source prototypes with approximate rather than reconstructed underwater anatomy; Stage 5.2 will need careful motion and edge work.

## Verification and changes

Focused River Playwright checks passed **12/12** in Chromium and WebKit: both phases and reverse scroll, two independent animals, mask registration, pointer depth, eleven target viewports, Motion off, reduced motion, Light quality and the Chapter 03 handoff. River motion unit tests passed **2/2**. Final full-suite checks passed: TypeScript typecheck; ESLint; Prettier; Vitest **23/23** across eight files (including component tests); Playwright **110/110** in Chromium and WebKit; and the production build. `git diff --check` passed. The build emits an existing advisory for a 580.61 kB shared JavaScript chunk; it does not fail. Prettier excludes the source asset library and generated runtime manifest so their supplied or reproducible formatting stays intact.

Changed or added: `Scene04RiverOfArmor.tsx`, `src/scenes/river/{riverConfig,riverMotion,River.module.scss}`, `tests/{riverMotion.test.ts,e2e/river.spec.ts}`, `scripts/prepare-stage5-assets.py`, the source and runtime asset libraries, `STAGE-5-MASTER-SPEC.md`, this report, `PROGRESS.md`, `ROADMAP.md`, `ARCHITECTURE.md` and `ANIMATION-ARCHITECTURE.md`. No prior chapter product code was modified during Stage 5.1. No push or deployment.

## Local preview

The Vite server on port 4178 was confirmed by PID/CWD to run from this working directory. HTTP returned 200, and the served `Scene04RiverOfArmor.tsx` contains both new phase titles. `http://localhost:4178/#river-of-armor` was opened in Chrome. The server was left running for visual acceptance.
