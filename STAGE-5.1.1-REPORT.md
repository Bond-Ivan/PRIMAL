# Stage 5.1.1 — Spatial Anchoring & Triceratops Integration

**Status:** implemented and internally reviewed on `stage-5-river-of-armor`; Stage 5.1 had preliminary user approval, and the user approved this spatial correction before Stage 5.2 began. Chapter 04 is not finally accepted.

## Cause and correction

Stage 5.1 placed the river base, far Triceratops and near Triceratops under one outer scale/Y camera, but then applied different pointer, scroll and idle translations to each image. The near cutout used 54/30 px pointer response, +15/+20 px scroll response and 1.1 idle multiplier; the far cutout used 30/16 px, −10/+10 px and 0.8. The base used 11/7 px, zero scroll and 1.0 idle. Each wet cutout carries a baked water contact area. Thus the animal and its water patch translated together across a comparatively stationary river plate. The local masks followed each cutout correctly, but did not prevent the entire water patch from sliding over the base.

`Scene04RiverOfArmor.tsx` now mounts three distinct images and their masks inside one `data-river-group`. Its parent scroll, pointer and idle wrappers receive one `world` motion sample per frame. The existing outer `.world` applies one scale and vertical camera translation around the existing shared transform origin (50% 56%; 51% 62% on mobile). The base and both animals therefore share the same final camera matrix. The animals keep their individual responsive layout translations and base scales, independent opacity/reveal, DOM elements and native 1672×941 registration frames. No local animal animation was added. The water surface mask and two reflection masks remain paired with their own art within this common camera space, ready for a future effect renderer.

| Motion group                   | Pointer X/Y envelope (desktop CSS px) | Scroll X/Y (CSS px) | Idle multiplier |
| ------------------------------ | ------------------------------------: | ------------------: | --------------: |
| River World: base + far + near |                                11 / 7 |               0 / 0 |             1.0 |
| Foreground rocks               |                               88 / 39 |            −33 / 48 |             1.2 |
| Left vegetation                |                              112 / 51 |            −72 / 26 |            1.45 |
| Right vegetation               |                              118 / 49 |             76 / 23 |             1.3 |

The whole world retains its camera scale of 1.085–1.11 and up to 20 px upward travel. The common river pointer input eases once per frame; the common idle clock has the same phase for all three images. On compact/coarse pointer devices pointer movement remains gated as before, while foreground scroll depth and responsive animal layouts remain active. Light quality reduces idle drift; Motion off and reduced motion retain static composition and both phases. The optional cycad was already omitted from the accepted composition because its roots sat in water; it was not introduced here.

## Measured registration and visual review

At fixed 56% local scroll, nine pointer positions (centre, each side, top, bottom and four corners, outside the header) were sampled in the live browser. Image-space points at the near muzzle (627,732), near foreleg (1150,763) and far muzzle (418,627), plus their matching mask positions, retained their offsets from the corresponding river coordinates within the browser's reported 0.001 CSS px precision. After 1.4 seconds of idle camera motion the near and far relative X/Y drift was also 0.000 CSS px. The same sweep moved the rocks by up to 82.229 px X / 31.779 px Y, left vegetation by 108.147 / 43.912 px and right vegetation by 114.297 / 41.758 px relative to the river. Playwright also checked these contact points against a 1.5 px limit at all nine positions, verified mask registration and checked common scale at different scroll progress values.

Reduced JPEG reviews of the left and right pointer extremes at 1440×900 show both wet animals standing in the same river view, with the foreground shifting independently. Tablet 768×1024 and phone 390×844 reviews retain the large near head, both animals, river and interface. No obvious rectangular water patch boundary or detached reflection appeared at those inspected positions. The source wet cutouts contain static baked water and approximate contact detail; their visual blending and dynamic reflection remain work for Stage 5.2. No original asset was changed, and no water animation, third phase, crocodilian or split-level content was added.

## Transitions and checks

The focused Chapter 04 checks passed **12/12** across Chromium and WebKit, covering both phases, reverse scroll, mask alignment, independent image instances, nine pointer positions, idle and scale registration, 11 responsive viewports, preference gates and the Chapter 03 handoff. A previous Chapter 01 browser helper sometimes issued one scroll before route restoration completed; it now retries that same scroll until the pre-existing >60% progress assertion passes. The Chapter 01 product code and its assertions were not changed. The first heavily parallel full run had five timing failures; four passed on targeted retry, and the remaining old navigation test passed after the helper stabilization. The final two-worker full run passed 110/110.

Final verification: TypeScript **passed**; ESLint **passed**; Prettier **passed**; Vitest/component tests **23/23 passed**; Playwright Chromium/WebKit **110/110 passed**; production build **passed**; `git diff --check` **passed**. Vite retains a non-failing advisory for the approximately 581 kB shared JavaScript chunk.

The active six art planes and three masks remain separate. `data-river-group` is the parent registration point for future masked water and reflection effects; each `data-river-frame` remains the exact local art/mask registration point. Stage 5.2 can attach effects there without moving or rebaking the animals. No push or deployment was performed.
