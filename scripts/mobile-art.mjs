// Run with Node and libwebp's cwebp when chapter art changes. Commit the
// variants and index together so dev and Pages serve the same textures.
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";

const root = "public/assets-optimized";
const sources = [
  /^(dew-leaf|fern-bush|fog-deep|tree-massive|sauropod-.*|s01-(canopy-top|dawn-titans-base|foreground-right|terrain-v2|valley-mist|distant-mountains))\.webp$/,
  /^s02-(forest-.*-base|dryosaurus-hero|ornitholestes|glyptops-turtle|jurassic-dragonfly)\.webp$/,
  /^s03-(sky-base|clouds-.*|mountains-far|cliffs-midground|rock-.*)\.webp$|^s03-pterosaur-wing-close\.png$/,
  /^s04-(a0[1-9]|river-cloudless-plate|foreground-river-rocks|mountain-.*|sky-clouds|split-fishless)\.png$|^s04-triceratops-.*-wet\.webp$|^underwater-depth\/.*\.(webp|png)$/,
  /^s05-(fish-[ab]|mosasaur-master|rock.*|ocean-base)\.webp$/,
  /^s06-(volcanic-.*|volcano-master|rocks-.*|trex-master|trex-closeup|foreground-.*|main-reveal-rock)\.webp$/,
];
const index = [];
for (const [i, pattern] of sources.entries()) {
  const dir = "scene-0" + (i + 1);
  for (const file of readdirSync(join(root, dir), { recursive: true }).sort()) {
    if (!pattern.test(file)) continue;
    const key = dir + "/" + file;
    const input = join(root, key);
    if (statSync(input).size < 90000) continue;
    const output = join(root, "mobile", key.replace(/\.png$/, ".webp"));
    mkdirSync(dirname(output), { recursive: true });
    const [width, height] = dimensions(input);
    const limit = /trex|terrain|forest-|river-cloudless|sauropod-hero/.test(
      file,
    )
      ? 1440
      : /fish|a0[5-9]|fern-bush|dew-leaf|fog/.test(file)
        ? 800
        : 1152;
    const resize =
      Math.max(width, height) > limit
        ? [
            "-resize",
            width >= height ? String(limit) : "0",
            height > width ? String(limit) : "0",
          ]
        : [];
    execFileSync("cwebp", [
      "-quiet",
      "-q",
      /trex|sauropod/.test(file) ? "83" : "76",
      "-m",
      "5",
      ...resize,
      input,
      "-o",
      output,
    ]);
    index.push(key);
  }
}
writeFileSync(
  "src/scenes/mobile-art.json",
  JSON.stringify(index, null, 2) + "\n",
);

function dimensions(input) {
  if (input.endsWith(".png")) {
    const data = readFileSync(input);
    return [data.readUInt32BE(16), data.readUInt32BE(20)];
  }
  const info = execFileSync("webpinfo", [input], { encoding: "utf8" });
  return [
    Number(info.match(/Width: (\d+)/)[1]),
    Number(info.match(/Height: (\d+)/)[1]),
  ];
}
