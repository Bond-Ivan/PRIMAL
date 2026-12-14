# Chapter 06 asset mapping

The supplied Stage 7 working pack is preserved here. `originals/` contains the approved source art; `working/` contains registered composition textures. `masks/`, `rig/`, and `reference/` preserve the preparation data for later stages. The ZIP's original checksum list is `archive-SHA256SUMS.txt`; its paths refer to the archive layout.

Stage 7.1 renders eleven textures from `working/` as full-resolution, lossless WebP files in `public/assets-optimized/scene-06/`. `src/scenes/king/assets.ts` maps these files to the eleven spatial planes. `build-runtime.py` checks source SHA-256 values against `asset-manifest.json`, builds the WebP files, verifies decoded visible RGB and alpha, and writes `runtime-manifest.json` with source, mask, and output checksums.

The build applies four feather masks once to source alpha: `volcano-base-feather.png` to the volcano, `distant-base-feather.png` to distant rocks, `mid-base-feather.png` to midground rocks, and `closeup-tip-feather.png` to the close-up Tyrannosaurus. The other supplied masks and rigs remain preserved for Stage 7.2; they are not animated in Stage 7.1.

The imported `reference/layout.mjs` and `reference/cinematic-timeline.mjs` are the final geometry and timing sources. The app uses copies under `src/scenes/king/` so Vite can import them. Regenerate derivatives with a Python environment containing Pillow and NumPy: `python assets/scene-06/build-runtime.py`.
