// Optional asset build: npm install --no-save --package-lock=false sharp@0.34.5
// Run node scripts/dawn-art.mjs after updating the PNGs and mobile WebPs.
// Use each WebP only as a size reference, never as the input for recompression.
import sharp from "sharp";
import { existsSync } from "node:fs";
import { join } from "node:path";

const root = "public/assets-optimized";
const sources = "public/source-library/assets";
const layers = [
  // Original PNG folder, image, desktop quality, optional compact quality.
  ["public/scene-01", "s01-sunrise-sky", 67],
  ["public/scene-01", "s01-right-mountain-massif", 67],
  ["public/scene-01", "s01-side-rock-vegetation", 67],
  ["public/scene-01", "s01-extreme-foreground-fern", 67],
  ["public/scene-01", "s01-distant-mountains", 67, 67],
  ["public/scene-01", "s01-valley-mist", 53, 53],
  ["public/scene-01", "tree-massive", 46, 42],
  ["public/scene-01", "s01-canopy-top", 46, 42],
  ["public/scene-01", "s01-foreground-right", 46, 42],
  ["public/scene-01", "fern-bush", 46, 42],
  ["public/scene-01", "dew-leaf", 46, 42],
  [join(sources, "atmosphere"), "sunbeams-warm", 53],
  [join(sources, "atmosphere"), "fog-deep", 53, 53],
  [join(sources, "creatures"), "sauropod-hero", 64, 56],
  [join(sources, "creatures"), "sauropod-upright", 64, 56],
  [join(sources, "geology"), "fern-rock-cluster", 75],
  [join(sources, "vegetation"), "large-leaf-plant", 75],
];

for (const [folder, name, desktop, mobile] of layers) {
  const original = join(folder, name + ".png");
  for (const [variant, quality] of [
    ["", desktop],
    ["mobile", mobile],
  ]) {
    if (!quality) continue;
    const base = join(root, variant, "scene-01", name);
    const webp = base + ".webp";
    const { width, height } = await sharp(
      existsSync(webp) ? webp : original,
    ).metadata();
    await sharp(original)
      .ensureAlpha()
      .resize(width, height, { fit: "fill" })
      .avif({ quality, effort: 7, chromaSubsampling: "4:4:4" })
      .toFile(base + ".avif");
  }
}
