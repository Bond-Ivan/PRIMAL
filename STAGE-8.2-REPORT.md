# Stage 8.2 — Species Details & Interactive Museum

## Scope and routes

Nine individual exhibits now resolve from the Stage 8.1 registry:

| Exhibit             | Route                          | Art direction                 |
| ------------------- | ------------------------------ | ----------------------------- |
| Sauropod            | `/archive/sauropod`            | Monumental Jurassic valley    |
| Dryosaurus          | `/archive/dryosaurus`          | Sunlit forest clearing        |
| Ornitholestes       | `/archive/ornitholestes`       | Predator at the forest edge   |
| Glyptops            | `/archive/glyptops`            | Stream margin and shell study |
| Pterosaur           | `/archive/pterosaur`           | Coastal flight                |
| Triceratops         | `/archive/triceratops`         | River encounter               |
| Ancient crocodilian | `/archive/ancient-crocodilian` | Low river ambush              |
| Mosasaur            | `/archive/mosasaur`            | Deep ocean blue               |
| Tyrannosaurus rex   | `/archive/tyrannosaurus-rex`   | Volcanic finale               |

`src/pages/Pages.tsx` resolves each slug via `speciesBySlug`; an unknown slug renders the existing 404. `src/archive/SpeciesDetails.tsx` shares the museum structure, while `src/archive/exhibits.ts` defines the distinct palette, framing, environment, anatomy image dimensions, applicable hotspots and gallery captions. `Species.module.scss` supplies individual desktop compositions and a vertical mobile presentation. The existing artwork in `public/assets-optimized/scene-01` through `scene-06` supplies every image. No new source illustration is needed for this stage.

## Learning systems

Each page has a hero, scientific profile, schematic Jurassic/Cretaceous guide, anatomical image with clickable markers, accessible list of all related Field Notes, scale area, habitat context, visual gallery, source list and links to the archive, adjacent exhibits and its chapter. The geological guide explicitly avoids implying a precise taxon range; only the sourced T. rex range is shown numerically.

Field Notes and sources come from the existing `content.ts` and `assets.ts`. The modal uses `MuseumDialog`, including internal scrolling, previous/next note controls and focus return. Opening a note uses the existing discovery ID and `primal.discovery.v1` journal; visiting an exhibit does not alter progress. Repeated opens are deduplicated by the established progress store. Anatomy markers use the source note anchors over images with matching intrinsic aspect ratios. All notes remain available from the list, including topics without a suitable marker on the crocodilian surface image.

`SpeciesScale.tsx` reuses the chapter comparisons for seven exhibits. Ornitholestes gets a two-metre length guide against the existing 1.75 m reference human on the same metre grid. Glyptops has no unsupported numerical size: its panel explains the evidence limit. The sauropod, pterosaur, crocodilian and mosasaur graphics remain labelled as representative comparisons rather than measurements or identifications of the artwork.

`species.ts` now records sourced Dryosaurus length and confirmed fossil distributions where available, plus supporting pterosaur and mosasaur art. The images of unnamed higher clades retain their cautious labels. Habitat images and poses are presented as artistic reconstruction, not fossil-site certainty.

The Archive's main exhibit link goes to its detail route; the chapter link remains. Search and filters are URL parameters, carried into detail navigation and restored on the return link. Previous/next links preserve that return context. Unknown pages cannot award notes.

## Visual review and measured behaviour

All nine heroes were opened in Chrome at 1440 × 900 and 390 × 844, and all nine pages were checked in Chromium and WebKit at 1440 × 900, 768 × 1024 and 390 × 844. Additional archive regression covers 1920 × 1080, 1600 × 900, 1280 × 720 and 1024 × 768. Every captured detail page returned HTTP 200 and had document width equal to its viewport at the measured desktop and phone sizes. The page E2E checks also found no horizontal overflow at tablet size. The desktop review led to fixing broken long-word titles and the Ornitholestes crop; revised frames were inspected again. A phone-width interaction test exposed overlapping T. rex and pterosaur markers; those controls now fan out while small dots retain their image-coordinate anchors. Every dense marker opens its own note in both browsers. Inspecting all nine anatomy plates also caught a Dryosaurus feeding marker above the tail; it now points to the mouth on this particular artwork, without changing the expedition's original note anchor. Mosasaur breathing remains available as a Field Note rather than claiming an arbitrary anatomical point. Browser fetches returned HTTP 200 for all 80 referenced exhibit image elements, including gallery artwork.

In a local Chrome headless pass against Vite on port 4177, navigation `DOMContentLoaded` values for the nine detail routes ranged from **115 to 134 ms** (median **120 ms**). Each visit used a fresh page in one browser process; these numbers describe that dev-server run, not production field performance. No FPS claim is made. The detail route adds no WebGL context or animation loop. Pointer parallax is a single hero listener removed on unmount and disabled for Motion off, Light quality or reduced motion. Lower artwork uses lazy loading; the hero loads eagerly.

## Checks and acceptance boundary

- TypeScript typecheck, ESLint, Prettier, 42 Vitest tests, production build and `git diff --check` passed after the anatomy corrections.
- The complete Playwright suite passed with two workers: **274 passed, 2 intentional WebKit skips**. It covers the six chapters, five transitions, Archive and new exhibits. An earlier four-worker run had four timing failures (one slow hero image and three existing scene readiness checks); the affected existing checks passed sequentially and the complete two-worker run passed.
- The final focused Playwright run of all nine detail pages, mobile marker taps, note progress, responsive widths, filtered return, history and 404 passed in Chromium and WebKit: **28/28**.
- Existing six expedition chapters and five inter-chapter transitions remain in their separate route. Flying Leaves System remains disabled.

The geological guide is intentionally schematic where precise ranges are not sourced. Glyptops has no numerical scale claim. Scientific source URLs are carried from existing Field Notes; external sites were not fetched as part of the local browser check. The original PNG/WebP artwork was sufficient, so no new graphic asset is requested. User visual acceptance remains open.

Stage 8.2 awaits the user's visual acceptance. Stage 8 as a whole is still in progress; Stage 8.3 has not begun. No push, merge or deployment is part of this checkpoint.
