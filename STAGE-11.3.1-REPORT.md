# Stage 11.3.1 — Premium Interface Redesign

**Status:** Technical implementation complete on `stage-11-responsive-performance`; user visual acceptance pending. Stage 12 has not started.

## Changes

- Rebuilt Sound, Language and Settings controls as React/CSS components using the approved dark green, ivory and aged gold styling. Four supplied WebP assets are used at runtime: trilobite, dinosaur, waterfall and ammonite. The existing scene art supplies the subtle backdrop and fern decoration.
- Added animated sound and language popovers, chevrons, settings entrance/exit, motion and quality selectors, and an ammonite volume indicator. Existing AudioRuntime, preferences, route state, scenes and progress remain connected to the same systems.
- Localized six new control strings in EN, RU and zh-Hans. Kept one-line desktop links. Corrected mobile sound-panel clipping and made the long Russian quality option fit through layout rather than smaller type.

## Verification

- TypeScript, targeted ESLint and Prettier, translation completeness (832 source strings, three languages, seven sections), three app unit tests, production build and `git diff --check` passed.
- Targeted Playwright: six Chromium and five WebKit localization/layout/control scenarios passed. After the last CSS adjustment, the two premium-control scenarios passed again in both engines (four passes). Three existing Chromium audio lifecycle scenarios also passed.
- Visual checks compared the approved references with 1440 × 900, 390 × 844 and 320 px captures; EN, RU and zh-Hans settings were reviewed. The Russian quality labels fit at 390 and 320 px, with no document overflow. Touch opening, reduced-motion timing, focus restoration, the motion-knob travel and sound-panel bounds were checked in Chromium; WebKit checked the same mobile bounds and control workflows.
- The first targeted E2E attempt timed out because older tests searched for the English `Language` accessibility name after switching to Russian. Selectors now use the stable `aria-controls` relationship; the addressable rerun passed. No full browser regression was run for this component-scoped stage.

## Responsive navigation follow-up

- Replaced the former mobile slab and two-column chapter grid with a right-side museum drawer. It separates the three main routes from six indexed chapters, uses existing fern art, and keeps the panel crisp above a 5 px blurred backdrop. EN, RU and zh-Hans were visually checked at 390, 320 and 768 px respectively.
- Reused the modal body overflow lock and the existing Lenis pause controller. Wheel, touch and scroll keys cannot move the background; the drawer may scroll internally. The lock remains until its 240 ms exit finishes, then restores the saved scroll/camera position and menu-button focus. Backdrop, close button, Escape and navigation links close the drawer; reduced motion skips the travel.
- Translation completeness now reports 835 source strings across three languages and seven sections. Three new navigation scenarios passed in Chromium and WebKit. Two existing chapter/atmosphere scenarios and the responsive header scenario also passed in both engines after updating selectors for the new markup. The tests verify focus trap, background lock, inner scrolling, link order and destinations, layer order, locale/audio/settings compatibility and one-line desktop links. No full browser regression was run.

## Limits

Final artistic approval of the supplied interface concept remains with the user. No cinematic scene, audio mix, route, global architecture or deployment was changed. No push or merge was performed.
