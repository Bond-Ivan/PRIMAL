# PRIMAL / Stage 3 — The Ancient Forest

25 PNG assets: 5 opaque base panoramas, 4 animal overlays, 10 environment overlays, 5 opaque Field Note images, 1 scale comparison overlay. All dimensions preserved. Ten opaque assets are byte-identical to their selected originals. Fifteen RGBA assets are processed derivatives; source files were not overwritten.

Alpha cleanup: faint pixels (alpha <= 6) removed, distant weak coverage pruned, near-opaque alpha >= 250 normalized to 255 except for dragonfly, selective edge color correction. Dragonfly wings kept on their original alpha curve apart from faint residue removal. Dragonfly is a single sprite, not a wing rig. Do not simulate limb motion by sliding fixed animal sprites.

manifest.json contains dimensions, source and output SHA-256, processing counts, and visible bounds at alpha >= 128 in pixel coordinates [left, top, right-exclusive, bottom-exclusive]. For Compare Scale use these bounds rather than transparent canvas width. The 25th image visible width is 2103 pixels. Reference human/bus assets are already in Stage 2.

Overlay trunks, foliage, roots and rocks that touch canvas edges should remain anchored outside viewport where intended; never reveal hard cut edges. Use linked transforms for animal, ground and contact shadows. Do not crossfade mismatched ground planes. Source panos are about 1672px wide; avoid aggressive 4K zoom. Check final scene and mobile crop in browser. Visual quality review is not scientific validation; animals and plants are artistic reconstructions.
