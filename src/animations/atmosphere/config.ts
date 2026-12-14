export type LeafPlane = "far" | "middle" | "foreground";
export type AtmospherePreset =
  | "dawn"
  | "forest"
  | "river"
  | "archive"
  | "forest-exhibit"
  | "land-exhibit"
  | "river-exhibit"
  | "about"
  | "none";

export const leafAssets = {
  "01": "/assets-optimized/flying-leaves/leaf-01.webp",
  "02": "/assets-optimized/flying-leaves/leaf-02.webp",
  "04": "/assets-optimized/flying-leaves/leaf-04.webp",
  "06": "/assets-optimized/flying-leaves/leaf-06.webp",
} as const;

interface Preset {
  counts: readonly [far: number, middle: number, foreground: number];
  opacity: number;
  wind: number;
  heroOnly?: boolean;
}

export const atmospherePresets: Record<AtmospherePreset, Preset> = {
  dawn: { counts: [2, 2, 1], opacity: 0.72, wind: 0.68 },
  forest: { counts: [3, 4, 2], opacity: 0.92, wind: 0.88 },
  river: { counts: [1, 1, 0], opacity: 0.62, wind: 0.55 },
  archive: { counts: [1, 0, 0], opacity: 0.43, wind: 0.35, heroOnly: true },
  "forest-exhibit": {
    counts: [1, 2, 1],
    opacity: 0.52,
    wind: 0.5,
    heroOnly: true,
  },
  "land-exhibit": {
    counts: [1, 1, 0],
    opacity: 0.48,
    wind: 0.4,
    heroOnly: true,
  },
  "river-exhibit": {
    counts: [1, 0, 0],
    opacity: 0.42,
    wind: 0.36,
    heroOnly: true,
  },
  about: { counts: [1, 0, 0], opacity: 0.35, wind: 0.32, heroOnly: true },
  none: { counts: [0, 0, 0], opacity: 0, wind: 0 },
};

export function resolveAtmosphere(
  pathname: string,
  chapterId: number,
): AtmospherePreset {
  if (pathname === "/") {
    switch (chapterId) {
      case 1:
        return "dawn";
      case 2:
        return "forest";
      case 4:
        return "river";
      default:
        return "none"; // Sky, ocean and volcano keep their own atmospheres.
    }
  }
  if (pathname === "/archive") return "archive";
  if (pathname === "/about") return "about";
  if (!pathname.startsWith("/archive/")) return "none";
  const slug = pathname.slice("/archive/".length);
  if (["dryosaurus", "ornitholestes", "glyptops"].includes(slug))
    return "forest-exhibit";
  if (slug === "sauropod") return "land-exhibit";
  if (["triceratops", "ancient-crocodilian"].includes(slug))
    return "river-exhibit";
  return "none";
}

export function activeCounts(
  preset: AtmospherePreset,
  viewportWidth: number,
): readonly [number, number, number] {
  const [far, middle, foreground] = atmospherePresets[preset].counts;
  if (viewportWidth <= 700)
    return [Math.min(far, 2), Math.min(middle, 2), Math.min(foreground, 1)];
  if (viewportWidth <= 1100)
    return [Math.min(far, 2), Math.min(middle, 3), Math.min(foreground, 1)];
  return [far, middle, foreground];
}

const smooth = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

export function atmosphereVisibility(
  preset: AtmospherePreset,
  pageScrollY: number,
  viewportHeight: number,
  forestPhase: number,
  riverProgress: number,
) {
  if (preset === "none") return 0;
  if (preset === "forest" && forestPhase >= 4) return 0;
  if (preset === "river") return 1 - smooth((riverProgress - 0.59) / 0.12);
  if (atmospherePresets[preset].heroOnly)
    return (
      1 - smooth((pageScrollY / Math.max(1, viewportHeight) - 0.38) / 0.58)
    );
  return 1;
}
