import { copyFile, link, mkdir, readdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";

// Vite copies every public file before pruning, including large reference boards.
// Materialize only runtime assets after bundling. Hard links avoid a second copy
// of the asset library on local disks; copy when linking is unavailable.
const output = resolve("dist");
const source = resolve("public");

async function materialize(from, to, relative = "") {
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const childRelative = join(relative, entry.name);
    if (
      childRelative === join("source-library", "references") ||
      childRelative === join("source-library", "preview.html")
    )
      continue;
    const fromPath = join(from, entry.name);
    const toPath = join(to, entry.name);
    if (entry.isDirectory()) await materialize(fromPath, toPath, childRelative);
    else if (entry.isFile()) {
      await rm(toPath, { force: true });
      try {
        await link(fromPath, toPath);
      } catch (error) {
        if (error.code !== "EXDEV" && error.code !== "EPERM") throw error;
        await copyFile(fromPath, toPath);
      }
    }
  }
}

await materialize(source, output);
