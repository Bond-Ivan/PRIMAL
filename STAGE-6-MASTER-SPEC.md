# Stage 6 — Into the Depths

Chapter 05 is one chapter of the six-chapter expedition. Its two full compositions are **The Ancient Ocean** and **Leviathan**. The camera approaches the same animal and environment continuously; the approach is not a third page. Chapter 06 remains a separate preview until Stage 7.

## Stage gates

| Stage                                    | Scope                                                                                                                                            | Status                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| 6.0 — Asset Preparation                  | Verify the supplied working pack, source lineage, composition references and rig integrity.                                                      | Complete                    |
| 6.1 — Ocean Environment & Composition    | Layered sea, rocks, small fish, one static mosasaur, reversible camera reveal, responsive layout and parallax.                                   | Complete; visually accepted |
| 6.2 — Mosasaur Animation & Living Ocean  | Integrate the prepared mesh, restrained swimming, registered caustics and autonomous marine effects.                                             | Complete; visually accepted |
| 6.3 — Cinematic Flow & Museum Experience | Integrate mesh-projected anatomy markers, seven sourced discoveries, Inspection Mode, Compare Scale and shared museum progress; verify handoffs. | Complete; visually accepted |
| 6.4.1 — Museum Interface Refinement      | Distinct Chapter 05 anatomical note crops, a 12 m representative profile and native nested scrolling across shared museum dialogs.               | Complete; visually accepted |
| 6.4 — Final Polish & Acceptance          | Full visual, device, accessibility and performance review; user acceptance.                                                                      | Complete; visually accepted |

## Architecture contract

- Retain one `#into-the-depths` section with one sticky viewport and one local progress value. Progress comes from the section's actual scroll range.
- Keep the opaque ocean base throughout both compositions. Render each depth plane independently in this order: base, distant fish, mosasaur, midground rocks, near fish, left and right foreground rocks, registered light and atmosphere, interface.
- Keep one `data-ocean-animal` layer. Stage 6.2 uses one deformed WebGL mesh when available and the master image as its mutually exclusive static fallback.
- Nest layout, scroll, pointer and idle transforms so each system owns a distinct element. Stage 6.2 deformation belongs within the animal layer.
- Treat the offline composition layout as a starting point. Verify against the live header and navigation at desktop, tablet and phone sizes.
- Motion off and reduced motion retain the scroll composition and static animal. Light quality retains swimming and marine effects at lower resolution/cadence while suppressing pointer and idle camera motion.
- Preserve Chapters 01–04, six-chapter navigation, journal and preferences. Stage 6.3 extends the existing museum components and progress schema; it adds no audio or Chapter 06 art.

See [STAGE-6.1-REPORT.md](STAGE-6.1-REPORT.md) for the approved composition baseline, [STAGE-6.2-REPORT.md](STAGE-6.2-REPORT.md) for the living ocean, and [STAGE-6.3-REPORT.md](STAGE-6.3-REPORT.md) for the original museum implementation. See [STAGE-6.4.1-REPORT.md](STAGE-6.4.1-REPORT.md) for the refinement and scrolling checks, and [STAGE-6.4-REPORT.md](STAGE-6.4-REPORT.md) for final acceptance. Stage 6 — Completed and visually accepted. Chapter 05 — Accepted.
