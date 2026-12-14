# Stage 8.1 — Prehistoric Archive & Species Registry

## Inventory and scientific scope

Nine featured exhibits were confirmed across the six active chapters:

| Exhibit             | Chapter | Identification                                                     | Related Field Notes |
| ------------------- | ------- | ------------------------------------------------------------------ | ------------------- |
| Sauropod            | 01      | Sauropoda; illustrated genus unknown                               | 3                   |
| Dryosaurus          | 02      | Dryosaurus                                                         | 2                   |
| Ornitholestes       | 02      | Ornitholestes                                                      | 1                   |
| Glyptops            | 02      | Glyptops                                                           | 1                   |
| Pterosaur           | 03      | Pterosauria; illustration resembles Pteranodon but is unidentified | 5                   |
| Triceratops         | 04      | Triceratops                                                        | 4                   |
| Ancient crocodilian | 04      | Crocodyliformes; illustrated taxon unknown                         | 5                   |
| Mosasaur            | 05      | Mosasauridae; illustrated species unknown                          | 6                   |
| Tyrannosaurus rex   | 06      | Tyrannosaurus rex                                                  | 7                   |

The sauropod, pterosaur, crocodilian and mosasaur entries deliberately stop above genus or species rank. A Diplodocus scale profile, Pteranodon composite wingspan, Deinosuchus comparison and Mosasaurus hoffmanni discussion are not identifications of their chapter illustrations. Fish, dragonflies and other decorative fauna have no supported exhibit identity. Approximate lengths appear only for Ornitholestes, Triceratops and T. rex, where existing educational material provides them. Unconfirmed heights, masses and body lengths are left absent.

## Data and sources

`src/archive/species.ts` is the typed source for Archive and future species pages. It has stable ID/slug, rank, display/scientific names, group, period, optional temporal range, habitat, diet, descriptions, optional dimensions, primary/supporting images, chapter and discovery IDs, reconstruction notes and scientific sources. The sources are resolved from the existing sourced Field Notes in `src/scenes/dawn/exploration/content.ts`, deduplicated by URL. Key sources already used by those notes include the [Natural History Museum dinosaur directory](https://www.nhm.ac.uk/discover/dino-directory/), [Natural History Museum mosasaur overview](https://www.nhm.ac.uk/discover/what-is-a-mosasaur.html), [National Park Service Dryosaurus account](https://www.nps.gov/dino/learn/nature/dryosaurus-elderae.htm), [UC Museum of Paleontology pterosaur overview](https://ucmp.berkeley.edu/diapsids/pterosauria.html), [Cossette and Brochu (2020)](https://doi.org/10.1080/02724634.2020.1767638), [Lindgren et al. (2013)](https://www.nature.com/articles/ncomms3423), and [American Museum of Natural History T. rex exhibit](https://www.amnh.org/exhibitions/permanent/saurischian-dinosaurs/tyrannosaurus-rex). The full per-exhibit URLs are available through `scientificSources` and their linked Field Notes.

## Archive design and behaviour

`/archive` now contains a large Tyrannosaurus-led introduction, compact controls, an asymmetrical image-led exhibit collection and a return-to-expedition close. It uses the site's Georgia typography, deep green/charcoal palette and gold accent. Each exhibit has an existing optimized creature image; the source art and rig registration are untouched. The hero uses the Chapter 06 master; the collection uses optimized Chapter 01–06 creatures. Offscreen art is lazy-loaded with reserved aspect ratio and no new rendering engine. A subtle image hover transition respects reduced motion.

Search trims and collapses spaces, ignores case, and matches display/scientific names. Group, period and habitat categories derive from actual registry values and combine with search. The result count is announced; the empty state and reset button are keyboard accessible. Each exhibit links to its actual chapter hash. The existing global Archive navigation now reaches the completed collection. No exhibit links to a Stage 8.2 placeholder.

The Archive reads `useDiscoveryProgress` from the existing `primal.discovery.v1` storage schema. It displays saved related notes per exhibit and a count of exhibits with at least one saved note. Reading an exhibit adds no discovery and changes no historical IDs or storage keys.

## Checks and limits

Chromium screenshots were inspected at 1440×900 and 390×844 after scrolling all nine specimens into view; all nine source images decoded successfully. A final WebKit view at 390×844 confirmed the mobile exhibit composition. Search, filtering, empty results, progress, reduced motion and horizontal overflow are covered in Chromium and WebKit E2E tests across 1920×1080, 1600×900, 1440×900, 1280×720, 1024×768, 768×1024 and 390×844. Route cleanup and Back navigation were verified in both browsers: expedition canvases and transition nodes unmount on entry to Archive, and all six chapters and five bridges return. The six-chapter structure test was adapted to the new archive.

TypeScript, ESLint, Prettier, 42 Vitest tests, production build and `git diff --check` passed. The final full Chromium/WebKit Playwright run with two workers passed 246 tests with two existing intentional WebKit skips. The earlier seven-worker runs each had one different borderline failure in unchanged Chapter 02/04 tests; both passed in isolation. No production chapter code was changed. The targeted Archive tests passed in both browsers, including route cleanup and navigation to an actual chapter.

The four unnamed illustrations cannot responsibly receive species-level claims without new source identification. Their existing graphics are sufficient for this stage. Individual Species Details and the full About page remain future work. The production bundle's large-chunk warning predates the Archive and remains for the later global performance audit. User visual acceptance is pending.
