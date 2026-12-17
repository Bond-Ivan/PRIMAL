import variants from "./mobile-art.json";

// Choose once so rotating a phone never swaps textures under a live WebGL rig.
export const compactArt =
  typeof window !== "undefined" &&
  window.matchMedia?.(
    "(max-width: 700px), (pointer: coarse) and (max-width: 1024px)",
  )?.matches;
const available = new Set(variants);

export function sceneArt(url: string) {
  if (!compactArt) return url;
  const root = "assets-optimized/";
  const offset = url.indexOf(root) + root.length;
  const key = url.slice(offset);
  return available.has(key)
    ? url.slice(0, offset) + "mobile/" + key.replace(/\.png$/, ".webp")
    : url;
}
