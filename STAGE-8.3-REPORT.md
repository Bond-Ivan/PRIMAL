# Stage 8.3 — About & Project Identity

## Scope and architecture

`/about` is an editorial React route rendered by `src/pages/AboutExperience.tsx` with its own SCSS Module. The existing `SiteLayout` supplies the header, settings, scroll runtime and footer. The About route does not enter the six-chapter registry or mount a chapter renderer. Its sections scroll naturally: volcanic hero, manifesto and registry-derived scale, linked six-world gallery, educational museum, scientific methodology and selected references, engineering study, independent-project disclosure, and a return to Expedition or Archive. The footer now links to all three routes and the reference anchor.

Chapter labels and anchors come from `scenes`; exhibit and Field Note counts come from `speciesRegistry` and the existing note arrays. The displayed references are deduplicated source objects from those Field Notes. No second scientific catalogue, attribution, contact identity or institutional affiliation was created.

The six gallery cards use the expedition's hash links. Navigation testing exposed retained About scroll on the first two chapters and on the final Expedition action. `ExpeditionPage` now applies an immediate scroll to a known chapter anchor after mount and resets to the first chapter on a new root-route push while leaving browser history restoration intact. All six cards and both About-to-Expedition actions were measured at their intended viewport positions.

## Art and interaction

The hero uses approved Chapter 06 volcanic base, volcano, Tyrannosaurus and foreground fern planes with a small pointer-depth response. The gallery uses approved base artwork from each chapter and keeps each environment distinct. The educational spread reuses the Chapter 06 skull Field Note artwork. The final invitation uses the Chapter 01 landscape. Lower images load lazily. The page adds no new art assets.

“Anatomy of a scene” stacks seven existing Chapter 06 image planes in a compact CSS composition. Composite and layered buttons change their spatial offsets and expose the names of the five plane groups: base, atmosphere, distant elements, subject and foreground. Native buttons provide pointer, touch and keyboard access. This is a lightweight explanatory study, not the calibrated Chapter 06 camera or a second WebGL renderer. The page starts no continuous animation frame loop or ScrollTrigger. Its only scheduled frame handles direct navigation to the source anchor and is cancelled on unmount. CSS disables optional motion under `prefers-reduced-motion`.

## Editorial accuracy

The scientific section distinguishes fossil evidence from choices of colour, soft tissue, behaviour, lighting and setting. Visuals are described as artistic reconstructions rather than photographs. AI-assisted image preparation, selection, spatial registration, animation and frontend work are stated plainly. The independent project does not imply museum collaboration or formal scientific review. Measurements and species identifications retain the existing Archive caveats.

## Verification and visual review

- TypeScript, ESLint, Prettier, 42 Vitest tests and production build passed. The build retains an existing large-entry-chunk warning; no new dependency was added.
- The targeted About, Dawn and smoke Playwright checks passed in Chromium and WebKit (36 tests). They cover route reload and history, six chapter links, Archive and Expedition actions, source-anchor navigation, keyboard and pointer controls, reduced motion, and seven viewports from 390 × 844 to 1920 × 1080.
- After the final hash-position correction, a further 56 Chromium/WebKit checks passed across About, Archive, Dawn, expedition structure and all inter-chapter transitions. This includes clicking all six chapter links and measuring their viewport position, plus returning to the first chapter from the final About action.
- The first full Chromium/WebKit pass had 290 passing tests, two intentional WebKit skips and four stale assertions expecting the old About placeholder heading. Those assertions were updated and the affected scenarios passed in both browsers. A later full pass found an existing ocean touch test using Playwright's auto-scrolling `locator.tap()`, which moved the marker out of its scene phase. At the measured 90% camera position the hotspot itself was visible and hit-testable. The test now taps its viewport coordinates, avoiding the artificial scroll; it passed in isolation. Another Chapter 06 test used a fixed 2.5-second bound for context recovery, including the time to render 60 new frames. It now compares the scene clock against measured active wall time while requiring the 2.5-second lost-context interval to be excluded. The depth-plane test also dropped a fixed travel ratio that ignored cinematic zoom, retaining a check for distinct plane motion and registered smoke/shadows. The final sequential Chromium/WebKit run passed **296 tests with two intentional WebKit skips**.
- Desktop and mobile captures were inspected after scrolling through all lazy imagery. Every referenced image completed, and no horizontal overflow appeared at 1440 × 900 or 390 × 844. The hero, six landscapes, skull spread, scene study and closing composition were reviewed. An invalid final-overlay selector in the first draft was corrected. The layered scene offsets were strengthened after a visual check showed too little distinction from Composite View, and the exposed canvas was given the page's dark tone.
- In one local Chrome headless pass against Vite on port 4177, About `DOMContentLoaded` was **116 ms** at 1440 × 900 and **117 ms** at 390 × 844. The full lazy-image walk had 0 broken images and 135/134 resource entries respectively. These are local dev-server observations, not production or field performance. No FPS claim is made.

## Boundaries

The scene study is intentionally illustrative; it does not reproduce the complete registered Chapter 06 renderer or its masked living effects. No new graphic asset was required. Stage 8.3 is ready for the user's artistic review; that acceptance remains open. Stage 8.4 has not begun. No push, merge or deployment was performed.
