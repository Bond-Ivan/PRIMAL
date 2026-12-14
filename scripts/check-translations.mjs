import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const sourceRoot = path.resolve("src");
const locales = ["en", "ru", "zh-Hans"];
const fields = new Set([
  "title",
  "description",
  "text",
  "summary",
  "category",
  "label",
  "heroLine",
  "environmentLabel",
  "galleryCaptions",
  "displayName",
  "group",
  "period",
  "habitat",
  "diet",
  "length",
  "height",
  "estimatedMass",
  "geographicDistribution",
  "temporalRange",
  "reconstructionNotes",
  "era",
  "intro",
  "wow",
  "transition",
  "audio",
  "caption",
  "subtitle",
  "eyebrow",
  "headline",
  "kicker",
  "name",
  "detail",
  "value",
]);
const attributes = new Set([
  "aria-label",
  "alt",
  "title",
  "placeholder",
  "label",
  "description",
  "eyebrow",
  "heading",
]);
const excluded =
  /^(?:https?:|\/|#|\.|--|data-|aria-|[a-z]+-[a-z]+$)|\.(?:webp|png|jpg|m4a|svg|json|mp3)(?:$|[?#])|^[0-9. %°/–—+×-]+$/i;
const extracted = new Set();

function add(text) {
  const value = text.replace(/\s+/g, " ").trim();
  if (
    value &&
    !/^(?:M\d|\d+svh$)/.test(value) &&
    /[A-Za-z]/.test(value) &&
    !excluded.test(value) &&
    value.length <= 600
  )
    extracted.add(value);
}
function scan(file) {
  const text = fs.readFileSync(file, "utf8");
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  function visit(node) {
    if (ts.isJsxText(node)) add(node.text);
    else if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node)
    ) {
      const parent = node.parent;
      let forced = false;
      if (ts.isJsxAttribute(parent)) forced = attributes.has(parent.name.text);
      else if (ts.isPropertyAssignment(parent))
        forced = fields.has(parent.name.getText(source).replace(/['"]/g, ""));
      else if (
        ts.isArrayLiteralExpression(parent) &&
        ts.isPropertyAssignment(parent.parent)
      )
        forced = fields.has(
          parent.parent.name.getText(source).replace(/['"]/g, ""),
        );
      if (
        forced ||
        (/\s/.test(node.text) &&
          /^[A-Z]/.test(node.text) &&
          !/[{}<>]/.test(node.text)) ||
        /^(?:On|Off|Full|Light|Next|Back|Search|All|Close|Open|Skip|Chapter|Length|Height|Mass|Land|Marine|Freshwater)$/.test(
          node.text,
        )
      )
        add(node.text);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "i18n") continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.tsx?$/.test(file)) scan(file);
  }
}
walk(sourceRoot);
const resources = Object.fromEntries(
  locales.map((language) => [
    language,
    JSON.parse(
      fs.readFileSync(
        path.resolve(`src/i18n/locales/${language}.json`),
        "utf8",
      ),
    ),
  ]),
);
const source = resources.en;
const allEnglish = new Set(
  Object.values(source).flatMap((entries) => Object.keys(entries)),
);
const errors = [];
for (const key of extracted)
  if (!allEnglish.has(key))
    errors.push(`unregistered source: ${key.slice(0, 110)}`);
for (const language of locales) {
  for (const [section, entries] of Object.entries(source)) {
    const translated = resources[language][section] ?? {};
    for (const key of Object.keys(entries))
      if (!translated[key]?.trim())
        errors.push(`${language}/${section}: missing ${key.slice(0, 90)}`);
    for (const key of Object.keys(translated))
      if (!(key in entries))
        errors.push(`${language}/${section}: stale ${key.slice(0, 90)}`);
  }
}
if (errors.length) {
  console.error(errors.slice(0, 25).join("\n"));
  console.error(`${errors.length} translation coverage errors`);
  process.exit(1);
}
console.log(
  `Translations complete: ${allEnglish.size} source strings, ${locales.length} languages, ${Object.keys(source).length} sections.`,
);
