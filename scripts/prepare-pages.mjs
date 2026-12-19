import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

const base = process.env.VITE_BASE_PATH || "/";
if (base === "/") process.exit(0);
if (!/^\/[A-Za-z0-9_-]+\/$/.test(base))
  throw new Error(`Invalid VITE_BASE_PATH: ${base}`);

const prefix = base.slice(0, -1);
const publicAsset =
  /\/(?:assets-optimized|audio|scene-01|scene-02|source-library)\//g;
let changed = 0;

async function prepare(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await prepare(path);
      continue;
    }
    if (!/\.(?:html|js|css)$/.test(entry.name)) continue;
    const original = await readFile(path, "utf8");
    let output = original.replace(publicAsset, (match, offset, source) => {
      // A mobile texture path can also contain a scene-01/ or scene-02/
      // directory. Only rewrite the public root, never the nested directory.
      if (source.slice(0, offset).endsWith("/assets-optimized/mobile"))
        return match;
      if (source.slice(offset - prefix.length, offset) === prefix) return match;
      changed += 1;
      return prefix + match;
    });
    if (entry.name === "index.html")
      output = output.replace('href="/archive"', `href="${base}archive"`);
    if (output !== original) {
      // Public files may be hard-linked into dist; never edit the source asset.
      await unlink(path);
      await writeFile(path, output);
    }
  }
}

await prepare("dist");
// Secondary entry points should not download the opening scene.
const home = await readFile("dist/index.html", "utf8");
const secondary = home.replace(
  /<link\b[^>]*href="[^"]*\/scene-01\/[^"]*"[^>]*>/g,
  "",
);
await writeFile("dist/404.html", secondary);

// Start the route's script, styles and saved language with the entry bundle.
// A preloaded stylesheet stays inactive until Vite imports the route.
const assets = await readdir("dist/assets");
const links = assets
  .filter((name) =>
    /^(ExpeditionPage|KingScaleComparison|progress)-.*\.(js|css)$/.test(name),
  )
  .map((name) => {
    const rel = name.endsWith(".js")
      ? 'rel="modulepreload"'
      : 'rel="preload" as="style"';
    return `<link ${rel} crossorigin href="${base}assets/${name}" />`;
  });
const locales = Object.fromEntries(
  assets.flatMap((name) => {
    const match = /^(ru|zh-Hans)-.*\.js$/.exec(name);
    return match ? [[match[1], base + "assets/" + name]] : [];
  }),
);
const localeHint = `<script>
  (() => {
    try {
      const language = localStorage.getItem("primal-language");
      const locales = ${JSON.stringify(locales)};
      if (!Object.hasOwn(locales, language)) return;
      const link = document.createElement("link");
      link.rel = "modulepreload";
      link.crossOrigin = "";
      link.href = locales[language];
      document.head.append(link);
    } catch { /* Storage is optional. */ }
  })();
</script>`;
await writeFile(
  "dist/index.html",
  home.replace("</head>", [...links, localeHint, "</head>"].join("\n    ")),
);
const speciesSource = await readFile("src/archive/species.ts", "utf8");
const speciesSlugs = [
  ...speciesSource.matchAll(/^\s*slug: "([a-z0-9-]+)",/gm),
].map((match) => match[1]);
if (!speciesSlugs.length) throw new Error("No archive routes found for Pages");
for (const route of [
  "archive",
  "about",
  ...speciesSlugs.map((slug) => `archive/${slug}`),
]) {
  const directory = join("dist", route);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, "index.html"), secondary);
}
await writeFile("dist/.nojekyll", "");
console.log(
  `Prepared Pages site at ${base}: ${changed} public asset references updated.`,
);
