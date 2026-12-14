import { rm } from "node:fs/promises";
import { resolve } from "node:path";

// Reference boards are preserved in public for archival work, but no runtime
// route requests them. Keep them out of the deployable copy only.
const output = resolve("dist");
await rm(resolve(output, "source-library/references"), {
  recursive: true,
  force: true,
});
await rm(resolve(output, "source-library/preview.html"), { force: true });
