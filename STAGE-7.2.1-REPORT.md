# Stage 7.2.1 — Interactive Parallax & Spatial Stability Fix

## Baseline and causes

The confirmed working copy is the Desktop repository on `stage-7-king-of-the-cretaceous`. Its starting HEAD was `6bb7c16` (Stage 7.1), with a clean worktree and Vite running from that repository on port 4177. The supplied screen recording shows the Stage 7.1 composition. This checkout has no Stage 7.2 animal, foliage, lava, smoke, particle, heat, or GPU animation runtime. Those systems therefore could not be preserved or verified as existing features; Stage 7.2 remains unstarted here.

The pointer defect came from the Chapter 06 scene using scroll and resize events only. It had no pointer input in its cinematic layout. The midground sliding came from a scroll camera factor of 0.55 for midground rocks versus 0.2 for the base terrain. The distant rocks used 0.35. That difference moved their bottom edges across the geological surface as the reveal progressed. No independent vertical scale or transform-origin defect was found in the current code.

## Fix

The scene now normalizes fine mouse coordinates against the sticky viewport, smooths them in its existing requestAnimationFrame scheduler, and passes them into the stateless cinematic layout alongside scroll progress. The pointer returns to neutral after leaving the scene or losing focus. Motion Off, Light quality, reduced motion, hidden tabs, and devices without a fine hover pointer disable the effect. The same layout transform drives each whole image plane; no body part receives a separate pointer offset.

The base, both geological rock planes, and both animal shots now share scroll camera travel. The animal and its contact shadows derive from the same pointer-shifted geometry. Smoke and volcano share one pointer amplitude, keeping the plume attached to the vent. Near ferns, boulders, tree, and reveal rock have progressively larger pointer travel. Pointer influence fades to zero in a narrow interval around both rock-covered shot changes and returns smoothly after each cut.

## Review and scope

Browser frames at five scroll positions and the two opposite pointer extremes were inspected at 1440×900. The measured midground-to-base horizontal gap stayed at 95.01 px through 10%, 25%, 50%, 80%, and 100% progress; the distant-to-base gap stayed at 72.51 px. Pointer extremes at the final composition reached approximately −0.874 and +0.872 normalized input, with visibly stronger fern and rock displacement than the base. The three compositions, animal grounding, smoke registration, rock cover, and previous chapters remain part of the regression checks.

TypeScript, ESLint, Prettier, Vitest (31 passed), production build, and `git diff --check` passed. The full Playwright suite in Chromium and WebKit passed 221 tests, with one pre-existing WebKit museum-touch test skipped. Seven viewport sizes, forward and reverse scroll, fixed-scroll pointer extremes, reduced motion, and the two covered cuts are covered. Separate mobile touch contexts in both engines reported no fine hover pointer and zero Chapter 06 pointer travel. The build retains its existing Vite chunk-size warning.

Stage 7.3 was not started. User visual acceptance of this correction remains pending.
