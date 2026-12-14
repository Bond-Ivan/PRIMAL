import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import i18n, { translate } from "./index";
import { speciesBySlug } from "../archive/species";

type Original = { base: string; last: string };
const textOriginal = new WeakMap<Text, Original>();
const attributeOriginal = new WeakMap<Element, Map<string, Original>>();
const attributes = [
  "aria-label",
  "aria-description",
  "alt",
  "title",
  "placeholder",
];
const excluded = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "SVG", "NOSCRIPT"]);
const englishKeys = Object.keys(
  i18n.getResourceBundle("en", "translation") as Record<string, string>,
)
  .filter((key) => key.length > 4 && /[A-Za-z]/.test(key))
  .sort((a, b) => b.length - a.length);

function replaceWholeFragment(
  value: string,
  fragment: string,
  replacement: string,
) {
  let result = "";
  let from = 0;
  while (true) {
    const index = value.indexOf(fragment, from);
    if (index < 0) return result + value.slice(from);
    result += value.slice(from, index);
    const left = index === 0 || !/[A-Za-z]/.test(value[index - 1]);
    const right =
      index + fragment.length === value.length ||
      !/[A-Za-z]/.test(value[index + fragment.length]);
    result += left && right ? replacement : fragment;
    from = index + fragment.length;
  }
}

function translateValue(value: string) {
  const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(value);
  if (!match) return value;
  const [, before, body, after] = match;
  const key = body.replace(/\s+/g, " ").trim();
  if (!key) return value;
  const direct = translate(key);
  if (direct !== key) return before + direct + after;
  // Dynamic labels may compose a static phrase with a species name or count.
  // Only replace complete, long source fragments; short words stay intact.
  let mixed = body;
  for (const fragment of englishKeys) {
    if (!mixed.includes(fragment) || translate(fragment) === fragment) continue;
    mixed = replaceWholeFragment(mixed, fragment, translate(fragment));
  }
  return before + mixed + after;
}

function localizeText(node: Text) {
  if (node.parentElement && excluded.has(node.parentElement.tagName)) return;
  const current = node.nodeValue ?? "";
  const prior = textOriginal.get(node);
  const base = prior && current === prior.last ? prior.base : current;
  const next = translateValue(base);
  textOriginal.set(node, { base, last: next });
  if (current !== next) node.nodeValue = next;
}

function localizeAttributes(element: Element) {
  let state = attributeOriginal.get(element);
  if (!state) {
    state = new Map();
    attributeOriginal.set(element, state);
  }
  for (const name of attributes) {
    const current = element.getAttribute(name);
    if (current === null) continue;
    const prior = state.get(name);
    const base = prior && current === prior.last ? prior.base : current;
    const next = translateValue(base);
    state.set(name, { base, last: next });
    if (current !== next) element.setAttribute(name, next);
  }
}

function localizeTree(root: Node) {
  if (root instanceof Text) {
    localizeText(root);
    return;
  }
  if (root instanceof Element) localizeAttributes(root);
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
  );
  while (walker.nextNode()) {
    if (walker.currentNode instanceof Text) localizeText(walker.currentNode);
    else if (walker.currentNode instanceof Element)
      localizeAttributes(walker.currentNode);
  }
}

function pageMetadata(pathname: string) {
  const species = pathname.startsWith("/archive/")
    ? speciesBySlug.get(pathname.slice("/archive/".length))
    : undefined;
  const section =
    species?.displayName ??
    (pathname === "/archive"
      ? "Archive"
      : pathname === "/about"
        ? "About"
        : pathname === "/"
          ? "Expedition"
          : "This path has vanished");
  document.title = `${translate(section)} — PRIMAL`;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute(
      "content",
      translate(
        species?.description ??
          "PRIMAL — Before Humanity. An expedition through prehistoric worlds.",
      ),
    );
}

export function LocaleRuntime() {
  const { pathname } = useLocation();
  useEffect(() => {
    const root = document.getElementById("root");
    if (!root) return;
    const refresh = () => {
      const language = i18n.language;
      document.documentElement.lang = language;
      try {
        localStorage.setItem("primal-language", language);
      } catch {
        /* private storage */
      }
      localizeTree(root);
      pageMetadata(window.location.pathname);
    };
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "characterData") localizeTree(record.target);
        else if (record.type === "attributes") localizeTree(record.target);
        else for (const node of record.addedNodes) localizeTree(node);
      }
    });
    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: attributes,
    });
    i18n.on("languageChanged", refresh);
    refresh();
    return () => {
      i18n.off("languageChanged", refresh);
      observer.disconnect();
    };
  }, []);
  useEffect(() => pageMetadata(pathname), [pathname]);
  return null;
}
