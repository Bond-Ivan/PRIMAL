# Stage 9 — Global motion polish

Stage 9 follows the six-chapter expedition, five Stage 7.5 scroll bridges, and Stage 8 museum. Stage 9.1 adds navigation between standalone pages. Stage 9.2 restores contextual Flying Leaves and atmospheric motion; Stage 9.3 is the final motion audit and acceptance. The six expedition chapters and five within-page bridges remain unchanged.

## Stage 9.1 architecture

`GlobalPageTransition` lives inside the shared `SiteLayout`, below the existing `BrowserRouter` and `ScrollRuntime`. It owns one transition phase (`idle`, `outgoing`, `covered`, `incoming`), a destination, a cancellation sequence, timers and route-position snapshots. It intercepts only unmodified same-origin link clicks whose pathname changes. Normal fragment links, modifier-clicks, new tabs and external links retain browser semantics. React Router remains the sole router; Back and Forward are observed through location changes.

The outgoing phase lasts 190 ms. The destination environment and, for an exhibit, its primary artwork begin loading at navigation request without delaying the route. After the route mounts, ScrollTrigger refreshes, Lenis recalculates the document height, and the destination scroll is restored before the atmospheric layer recedes over 400 ms. The entrance is complete after 430 ms. A new request cancels pending timers and frames. Reduced motion changes route immediately and uses no atmospheric layer.

The controller uses lightweight gradients, opacity and a small editorial heading reveal. Its palette depends on the destination exhibit or section. The treatments are museum entry, exhibit focus, collection return, exhibit shift, world return and editorial. Archive card and Hero art have incompatible crops, so Stage 9.1 deliberately uses atmospheric image continuity rather than distorting a shared element. No new artwork, audio, WebGL context or duplicated page tree is introduced.

Archive filters remain in the URL; scroll positions are saved by pathname and query. The transition controller restores Archive position on return and Back/Forward. Expedition chapter hashes are positioned after pinned spacer measurement. Modal components retain their own focus and scroll behavior; route unmount cleans them up. The controller does not run during scrolling between expedition chapters.

## Stage 9.2 architecture

The previous Stage 3.3 Canvas leaf renderer and clipped fern sprites were removed after visual review. The replacement uses four supplied, SHA-256-verified transparent WebP cutouts (`01`, `02`, `04`, `06`); quarantined `05` is excluded. `GlobalAtmosphere` is one persistent, non-interactive image pool under the shared header. It writes transforms and opacity through one RAF without per-frame React updates. `config.ts` selects density and environment; `motion.ts` owns individual lifetimes, paths, three depth planes, wind, pointer and scroll offsets. CSS fades the pool with Stage 9.1 route transitions. The Stage 7.5 bridges and local weather renderers are untouched.

Forest is the fullest preset (desktop far/middle/foreground `3/4/2`, tablet `2/3/1`, mobile `2/2/1`). Dawn uses `2/2/1`; river `1/1/0` and fades before underwater descent. Sky, ocean, volcanic chapter and marine/high-altitude exhibits render no ordinary leaves. Archive, suitable terrestrial exhibits and About use sparse Hero-only variants. A forest canopy phase hides the leaves. Context opacity eases across chapter seams. Motion and Light Quality preferences, system reduced motion, hidden tab and modal state gate or pause the renderer. Offscreen/zero-opacity contexts sleep until scrolling or a context change wakes them.

See `STAGE-9.2-REPORT.md` for the asset audit, tests, viewports and performance comparison.

## Stage 9.3 acceptance

The final motion audit checks the six expedition chapters, all five zero-height atmospheric bridges, context-aware Flying Leaves, standalone page transitions, Archive, Species Details and About. The forest phase action now lands just beyond the opaque boundary cut so the destination panorama is revealed. Internal technical and visual acceptance is complete; final artistic acceptance belongs to the user. See `STAGE-9.3-REPORT.md`. Stage 10 sound work remains separate.
