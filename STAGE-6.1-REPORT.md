# Stage 6.1 — Ocean Environment & Composition

## Checkpoint and assets

- Current project: `/Users/ruabaie/Desktop/primal-before-humanity-stage-3.2`; branch: `stage-6-into-the-depths`.
- Base: migration commit `41390f1`, descended from accepted Stage 5 commit `c6382b9`. The accepted four chapters were not edited.
- Supplied archive: `/Users/ruabaie/Downloads/PRIMAL_Stage6_Working_Assets.zip`. `python3 reference/verify-pack.py` verified 82 files and their SHA-256 values; `node rig/validate.mjs` validated 96 rig states with zero flipped triangles. The rig is retained in the supplied pack for Stage 6.2, not loaded by Stage 6.1.
- Source art preserved unchanged in `assets/scene-05/working/`: ocean base, mosasaur master, midground rocks, left and right foreground rocks, and fish A/B. Seven corresponding WebP derivatives are served from `public/assets-optimized/scene-05/`. [asset-manifest.json](assets/scene-05/asset-manifest.json) records source and runtime hashes and byte counts. The original archive, diagnostics and rig texture are absent from the runtime.
- Offline references inspected: Ancient Ocean, Approach, Leviathan and mobile compositions from `audit/composition/`. Browser framing was adjusted for the live header, side navigation and lower rail.

## Composition and camera

One 320svh sticky section on landscape and tablet screens gives a 220svh camera travel (1,980 px at 1440 × 900). Portrait phones use 300svh, giving 200svh travel (1,688 px at 390 × 844). Progress 0–1 is sampled from the section's actual height. Ancient Ocean holds through about 0.2; approach occupies 0.2–0.78; Leviathan resolves by 0.86 and remains through the end. The copy changes from “Into the Depths” to “Leviathan”; there is no separate approach section or duplicate pin.

The ordered planes are the opaque ocean base, distant fish, one mosasaur master, midground rocks, two near fish layers, left/right foreground rocks, and the interface. The base keeps 8% overscan and the same image through the chapter. The mosasaur starts at scale 0.452 (0.4 portrait), at an offset of 20.5% of viewport width and 10% of height (23% and 3% portrait), with opacity 0.62, brightness 0.53 and saturation 0.52. It approaches scale 1 at a final image width of 73vw (88vw portrait), centered at 57.5% × 52% (50% × 51% portrait). Its head, teeth, torso, fins and tail are visible in the final live frames. Midground rock starts at 56% × 88% and descends by 8% of viewport height on landscape screens; foreground rocks move outward to clear the silhouette. The fish retain their own depth planes.

Each layer nests separate layout, scroll, pointer and idle transform wrappers. The browser sample at 1440 × 900, Leviathan held at 90% progress with idle disabled, measured these approximate CSS-pixel excursions between pointer positions (30,450) and (1410,450); vertical excursions use (720,30) and (720,870):

| Layer                         | Configured X/Y amplitude | Measured X travel | Measured Y travel |
| ----------------------------- | -----------------------: | ----------------: | ----------------: |
| Ocean base                    |                14 / 9 px |           26.7 px |           16.7 px |
| Mosasaur                      |               37 / 23 px |           70.7 px |           42.8 px |
| Midground rock                |               48 / 28 px |           91.7 px |           52.1 px |
| Left / right foreground rocks |              105 / 40 px |     200.6 px each |      74.4 px each |

The distinct amplitudes preserve depth without exposing empty edges. The diagnostic `data-ocean-disable-idle` attribute only suppresses idle offsets during measurement. Normal idle camera motion resumes when the attribute is absent. Motion off, Light quality and reduced motion retain scroll-driven composition but disable pointer and idle movement.

## Browser review

Desktop frames at 1440 × 900 were inspected at the Ancient Ocean, halfway approach, Leviathan and chapter end, plus the Chapter 04 entry boundary. Phone frames at 390 × 844 were inspected at both full compositions. The environment remains continuous, the animal count remains one, the final silhouette stays fully in frame, and the header, rail and copy remain legible. The entrance uses a blue wash and a short gradient overlap over the outgoing river boundary. Chapter 06 is still the existing structural preview. The regression suite checks the Chapter 04→05 and 05→06 boundaries, reverse scrolling, viewport coverage, and horizontal overflow.

Automated Chromium and WebKit checks cover 320 × 568, 390 × 844, 402 × 874, 440 × 956, 768 × 1024, 1024 × 768, 1280 × 800, 1440 × 900, 1920 × 1080, 2560 × 1440 and 844 × 390 landscape. These are browser emulations, not physical-device tests. The new Chapter 05 suite also checks eleven forward/reverse progress stops, one world and one animal, continuous scale growth, parallax ordering and vertical travel, Motion off, Light quality and reduced motion. The accepted chapters are covered by the existing full suite.

## Verification and scope

TypeScript typecheck, ESLint, Prettier, 26 Vitest/component tests, production build and `git diff --check` pass. The complete Playwright suite passes **170/170** across Chromium and WebKit with two workers. An earlier seven-worker run produced 168/170: a mobile navigation click was intercepted by the existing sky viewport and one existing forest marker bound missed under load. Both checks passed in a focused 26/26 rerun and in the complete two-worker run; neither accepted chapter implementation or test was changed. Seven source/runtime asset pairs passed manifest hash verification. The production build emits its existing advisory for a JavaScript chunk over 500 kB.

The Stage 6.1 extension points are the reserved effect plane and the single animal wrapper; the prepared mesh texture and deformation logic remain offline until Stage 6.2. No swimming rig, animated caustics, particle system, museum panel, sound, Chapter 06 art, push or deployment was added. Browser emulation does not establish appearance on a physical phone, and the 04→05 color handoff can receive a broader art-direction pass in Stage 6.3.

Changed files: `src/scenes/Scene05IntoTheDepths.tsx`, `src/scenes/ocean/`, `tests/oceanMotion.test.ts`, `tests/e2e/ocean-chapter.spec.ts`, seven working PNGs, seven runtime WebPs, `assets/scene-05/asset-manifest.json`, this report, `STAGE-6-MASTER-SPEC.md`, `README.md`, `ARCHITECTURE.md`, `ROADMAP.md` and `PROGRESS.md`.
