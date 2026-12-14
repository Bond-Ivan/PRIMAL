# Stage 8 — Museum Archive, Species Details & About

Stage 8 extends the accepted six-chapter expedition with editorial museum pages. Stage 7.5's five atmospheric inter-chapter bridges remain the current expedition baseline. The Archive is a separate route, not a seventh chapter.

## 8.1 — Prehistoric Archive & Species Registry

- Inventory the featured animals from chapters 01–06 and the sourced Field Notes. Do not identify an illustrated animal from appearance alone. Decorative fish, insects and other unidentified background animals do not become specimens.
- Keep one typed registry in `src/archive/species.ts` with stable IDs and slugs, taxonomy, period, habitat, confirmed diet and length where available, art, chapter IDs, note IDs, source references and reconstruction caveats.
- Reuse the existing `primal.discovery.v1` journal and note IDs. Viewing an exhibit does not award a discovery.
- Present a dark editorial collection at `/archive` with search, scientific filters, result count, empty state and chapter links. Use existing optimized expedition art; keep the page naturally scrolling and light on animation.
- Verify keyboard access, reduced motion, desktop/tablet/mobile layouts, browser navigation, all six chapters and all five transitions.

## 8.2 — Individual Species Details

- Resolve `/archive/:slug` from the same nine-entry Species Registry. Unknown slugs render the existing 404.
- Each exhibit has its own art palette and composition, with a hero, sourced scientific profile, schematic geological guide, anatomy illustration, existing Field Notes, species-specific scale material, habitat reconstruction, gallery where artwork exists, sources and adjacent-exhibit navigation.
- Reuse the established `primal.discovery.v1` note IDs. Merely visiting a page never awards a discovery; opening a note does. Keep unsupported measurements and species identifications out of the exhibit.
- The archive's search and filters live in URL parameters and return from an exhibit. The existing six chapters and five bridges remain separate from the archive.
- See `STAGE-8.2-REPORT.md` for the implementation, measurements, visual review and acceptance boundary.

## 8.3 — About & Project Identity

- `/about` is a separate, naturally scrolling editorial route. Its volcanic multilayer hero, manifesto, asymmetrical six-world gallery, educational section, scientific editorial policy and references, engineering study, independent-project disclosure and two final actions present the identity of PRIMAL without adding a seventh chapter.
- Chapter titles and links derive from `scenes`; exhibit and Field Note counts derive from their registries. The selected scientific links derive from the same Field Note source records as the archive exhibits. No author name or institutional affiliation is invented.
- The Chapter 06 scene study uses seven existing image planes with a keyboard and touch accessible composite/layered switch. It does not mount the chapter renderer or start a new animation loop.
- See `STAGE-8.3-REPORT.md` for visual review, checks, measurement and remaining acceptance boundary.

## 8.4 — Final Polish & Acceptance

- Audit Archive, all nine Species Details routes, About, shared museum interactions, scientific references, navigation, saved progress and the six-chapter expedition regression.
- Keep the nine-entry Species Registry and existing 43 Field Notes as the single source for exhibit facts and discoveries. Preserve all five Stage 7.5 transitions and the disabled Flying Leaves System.
- Correct verified local defects without changing the expedition architecture or creating new artwork. Run TypeScript, ESLint, Prettier, Vitest, Chromium/WebKit Playwright and production build.
- See `STAGE-8.4-REPORT.md` for the final audit, measured local results and user acceptance boundary.

Stage 8 is technically complete after the Stage 8.4 checks. Artistic acceptance of the new museum sections remains with the user.

Stage 8.1 does not change the expedition's accepted cinematography, global transitions, sound policy or disabled Flying Leaves System.
