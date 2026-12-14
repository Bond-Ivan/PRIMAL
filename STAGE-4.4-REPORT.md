# PRIMAL — Stage 4.4 report

**Chapter:** Masters of the Sky · Chapter 03

**Branch:** `stage-4-masters-of-the-sky`

**Status:** Implemented and internally verified. Chapter 03 visual acceptance remains scheduled for Stage 4.6. No Stage 4.5 content was built.

## Baseline and visual defect

Stage 4.3 ended with a working single-context anatomical rig, but the animal was attached permanently to the far-mountain DOM plane. It inherited that plane's ±12px pointer envelope and small scroll scale, occupied one nearly fixed screen position, and retained the bright source contrast across the entire scene. Placing it behind cliffs removed the foremost overlay but did not create a flight path or changing distance. The supplied screenshot shows the resulting oversized, sharp animal near the lower part of the title. The unrelated small pet/chat overlay visible in that screenshot is not present in PRIMAL's DOM or source.

## World projection and camera

`skyFlight.ts` samples one reversible route from local scroll progress, with separate desktop/tablet and portrait coordinates. Its artistic distance changes continuously from 8.5 at the opening to 0.38 at the exit. Complete-animal scale is `clamp(1.55 / (distance + 0.65), 0.16, 1.72)`. The same depth value changes color grade, apparent sharpness, pointer/idle response and the directed stacking plane. The anatomical mesh, body and both wings remain in the same 2172×1764 registration and are scaled together. Low-frequency wind drift changes X/Y and bank while scroll is stopped; it is sampled from the shared weather clock and does not alter the reversible route. A development-only `data-sky-flight-frozen="true"` attribute freezes this trajectory for camera measurements, without freezing the environment.

`PterosaurRig.tsx` now has separate world, camera, pointer, idle, depth, flight-bank and local anatomical wrappers. `skyFlightRuntime.ts` writes these transforms from one sample. The world camera offsets match the terrain model: `(depth − 0.35) × 14 × progress` horizontally and `25 × depth × progress` vertically. Horizontal pointer envelope is 17–131px at 1440px desktop; vertical is 11–65px. Tablet multiplies pointer input by 0.67. Portrait has no mouse parallax and uses stronger relative autonomous route/scroll changes. Idle offset uses the shared 21px/12px low-frequency camera source multiplied by `0.32 + 0.9 × depth`. A single main rig crosses z planes 21, 35, 45, 55 and 75 at directed cloud/near-camera passages; it is never duplicated. Mid and near cloud imagery and haze provide actual partial occlusion. The far grade interpolates saturation 0.57→1, contrast 0.78→1, brightness 0.77→1 and blur 0.75px→0. The close animal retains source detail.

With the route frozen and fixed scroll positions, a cursor sweep across 1440×900 moved the animal by 68.4px horizontally / 18.9px vertically at 8% progress, 191.4px / 47.9px at 50%, and 226.4px / 56.1px at 74%. The same sweep moved mountains about 23px / 7.6px, cliffs 86px / 19px and near rocks 211px / 33px. These are observed end-to-end displacements after pointer easing, not CSS coefficients or physical-device measurements. They demonstrate that camera response grows with the animal's depth while the terrain maintains its own depth order.

## Five beats and flight

| Beat                 | Local progress | Direction and scene event                                                                                                                                                                     |
| -------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Into the Open Sky    | 0–18%          | The main animal begins distant at about 10% of desktop viewport width; two smaller independent flyers reveal life above the mountains. The original chapter heading remains.                  |
| The Coming Storm     | 18–38%         | Camera, rain, cloud crossings and cliff separation continue while the main animal approaches roughly 15–25% of viewport width.                                                                |
| Masters of the Air   | 38–60%         | The main rig crosses the middle atmosphere, glides and changes height; the roughly 30–45% desktop span leaves a calmer observation window for Stage 4.5.                                      |
| The Close Encounter  | 60–85%         | Perspective growth, stronger parallax, controlled bank and a bounded scripted wingbeat accompany a live cliff shadow.                                                                         |
| Wings Across the Sky | 85–100%        | The animal passes close to the camera; its near wing hands off to the supplied close texture, covers the viewport and reveals the unchanged Chapter 04 placeholder as the sticky scene exits. |

The main flight samples slow curved X/Y routes and perspective distance rather than translating one static PNG on a short loop. The ordinary 7.4-second GLIDE/UP/DOWN mesh cycle remains independent of scroll. A bounded scripted deflection blends into that cycle around 69–83% and 89.5–98.5%, so entry and exit preserve continuity. Body bob reacts to deflection. Reverse scroll restores the route, cloud plane, grade, shadow and wing wipe; weather, clouds and ordinary wingbeats continue forward in time. The text uses the existing English PRIMAL typography and changes only at phase boundaries. Phase 05 copy fades before the wing occupies the screen.

## Additional flyers and shadow

`skyFlock.ts` draws two distant animals into one low-resolution 2D Canvas, with no extra WebGL contexts. Their horizontal courses, heights, widths, banking and wingbeat clocks differ; the left/right GLIDE wings articulate subtly around their registered shoulders under the body. Their graded opacity falls as the main encounter takes over. Light quality reduces Canvas resolution. These tiny background instances are intentionally simpler than the main anatomical mesh.

`skyShadow.ts` forms a low-resolution silhouette from the current WebGL wings and registered body, flattens and blurs it in the direction of the upper-left light, and clips it to hand-selected dry cliff surfaces. The cliff alpha removes sky; the inverse existing combined waterfall mask removes falling water. The supplied `s03-pterosaur-shadow.png` is used when the live rig cannot render. The dynamic shadow peaks at 29% opacity, fades outside the encounter, and remains inside the same cliff plate transforms as rock and water. At 1440×900 near 76% progress, about 4,000 shadow Canvas pixels had nonzero alpha, with maximum alpha 71/255; no sky or waterfall pixel is a receiver. This is an artistic 2.5D projection, not a physical 3D ray trace.

## Wing passage and Chapter 04

The clean 1672×941 `s03-pterosaur-wing-close.png` is copied into the public Scene 03 assets without modifying its source; its SHA-256 and byte count are in the public manifest. It enters from the right as the main rig approaches, expands with overscan, and becomes a full membrane foreground. The technical brown cover behind the image activates only after the wing already fills the frame, preventing transparent holes during the last part of the passage. The wing layer rises above chapter copy and the global header at the close peak. The normal sticky section exit then reveals the existing River of Armor placeholder; reversing scroll reverses the wipe. Motion off and reduced motion keep the still composition and use ordinary document scroll as the accessible route to Chapter 04.

## Visual, browser and performance review

Compact local JPEG contact sheets no wider than 800px were used to inspect opening, observation, close approach and wing passage on 1440×900 desktop, 768×1024 tablet and 390×844 portrait. No full-size image was loaded into model context; no demo video was created. The original title remains readable, the animal grows without a position jump, shoulder roots remain covered, waterfalls continue beneath it, and the close texture covers the frame without an interior rectangular edge at its peak. A browser pixel check verified the shadow on the cliff Canvas. Browser viewport emulation is not a physical phone or tablet test.

At 74% progress, four separate 3.2-second browser samples drew 96–97 shared sky frames. Average whole-sky callback cost was 2.25ms on Chromium desktop, 1.91ms on Chromium portrait, 2.68ms on WebKit desktop and 2.62ms on WebKit portrait. The main rig portion averaged 0.61, 0.50, 0.43 and 0.42ms/frame respectively. These are browser automation measurements, not guaranteed hardware FPS. All samples had two active distant flyers and the shadow at 0.29 opacity.

Final verification: TypeScript, ESLint, Prettier, Vitest (6 files, 15 tests), Playwright (86/86 in Chromium and WebKit with two workers), production build and `git diff --check` passed. Earlier four-worker browser runs exposed transient scroll/resize timing in existing tests and the new portrait assertion; the portrait test now waits for responsive layout, both old timing tests passed separately, and the final two-worker full run passed. The existing jsdom Canvas warning and Vite's 561kB entry-chunk size advisory are nonfailing. Motion off, Light quality, reduced motion, viewport visibility and Chapter 01–02 regression checks are retained.

## Limits and Stage 4.5 extension

The world is a directed 2.5D reconstruction. Distant flyers use lighter Canvas articulation, and the cliff shadow uses a local receiver mask rather than reconstructed 3D geometry. The clean wing artwork is intentionally cropped and therefore uses overscan plus a late technical cover. `data-flight-depth`, `data-flight-distance`, `data-flight-scale`, the existing rig landmarks/silhouette and the development-only flight freeze provide stable attachment points for later educational hotspots. Stage 4.5 panels and Field Notes have not been added. Original images, Chapters 01–02, their accepted motion, and the Chapter 04 placeholder were not redesigned. No push or deployment was performed.

Changed files: `src/scenes/Scene03MastersOfTheSky.tsx`, `src/scenes/sky/{PterosaurRig,SkyEnvironment,SkyEnvironment.module,skyFlight,skyFlightRuntime,skyFlock,skyShadow,pterosaurRigRuntime,useSkyAnimation}`, `tests/skyFlight.test.ts`, `tests/e2e/{sky-flight,sky-rig}.spec.ts`, `public/assets-optimized/scene-03/{s03-pterosaur-wing-close.png,manifest.json}`, this report, `STAGE-4-MASTER-SPEC.md`, `PROGRESS.md`, `ROADMAP.md`, `ANIMATION-ARCHITECTURE.md` and `ARCHITECTURE.md`.
