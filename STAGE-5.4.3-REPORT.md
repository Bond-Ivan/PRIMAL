# PRIMAL — Stage 5.4.3 recovery

## Working copy and recovery

The requested workspace directory was absent. This working copy was made from `/Users/ruabaie/Desktop/primal-before-humanity-stage-3.2` at `a7e45fb`, including its pre-existing uncommitted Stage 5.4 changes. The original checkout was left untouched. Its initial Git status, binary diff, untracked files and HEAD are preserved in `recovery/stage-5.4.3-before/`. The new workspace has no `.git` directory because that path is read-only in this task.

## Causes and repairs

- The timeline held an additional “Approaching the Surface” title over the split photograph, then spent too long on nearly static images. It now has two exploration states, a short jaws-to-water reveal, an active descent and stable inspection windows.
- The former split shot used whole-scene opacity, and the deep photograph switched at a hard threshold. The split shot now rises into view with a moving waterline. A short textured water wash covers the perspective change before the deep shot appears. The framing keeps the image covering the viewport throughout descent.
- A dark `viewport::after` layer became opaque in the last 1.5% of Chapter 04, before Chapter 05 entered. Removing that layer keeps the underwater scene visible until the next chapter fills the screen.
- Scroll events called the split render loop with a zero timestamp, producing a negative elapsed time and runaway camera coordinates. The render loop now uses a monotonic timestamp and clamps elapsed time.
- The only underwater marker was gated to a late progress range and projected from the transformed image box without accounting for `object-fit: cover`. The two split and three deep markers now track source-image positions and remain available through their stable windows.
- Long vertical canvas strokes looked like rain over the water. Caustics are now short moving highlights near the riverbed. Rays, bubbles, particles and autonomous camera drift continue while scrolling is stopped when Motion is enabled.

## Scroll ranges

Chapter 04 uses a sticky 100svh viewport inside 650svh on desktop/tablet and 620svh on mobile. The desktop travel is 550svh; the mobile travel is 520svh. The jaws-to-split reveal occupies progress 0.655–0.705. Between Two Worlds is available for inspection at 0.715–0.815. Descent runs from 0.815 through the brief water wash at 0.895, then Beneath the Surface is available at 0.930–0.990. Earlier river, triceratops and crocodilian beats retain their existing timing.

## Museum and sources

Chapter 04 now has 14 Field Notes. Five cover Water & Air, Freshwater Ecosystems, Ancient Freshwater Fish, Sunlight Underwater and Life on the Riverbed. The existing ecosystem note was expanded rather than duplicated. The artwork is never used to identify a fish to species. Source links were opened and checked against Britannica, USGS, UC Museum of Paleontology, NOAA and EPA. The Expedition Journal and discovery counter derive their totals from the notes; previously saved discoveries remain valid.

## Verification

The local Vite preview on port 4177 was started from this working directory; `lsof` confirmed the listening process's cwd. In the browser, the jaws transition, split view, descent, deep view and Chapter 05 handoff were inspected at actual scroll positions. Reverse scrolling, mid-transition stops, desktop (1440 × 900), tablet (768 × 1024), mobile (390 × 844), Motion Off, Quality Light and Motion On were checked. All five new markers opened their respective notes; marker clicks preserved the scroll position. The Journal displayed 5/14 saved notes after those clicks, and the count survived reloads. No black frame, empty lower image band, double waterline or duplicate underwater composition was visible in the verified frames.

Technical checks: `npm run typecheck`, `npm run lint`, `npm run format`, `npm test` and `npm run build`.

No push or deployment was performed. Chapter 04 is ready for user review; it is not marked accepted.
