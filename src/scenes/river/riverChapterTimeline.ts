import { sampleCrocodilian } from "./crocodilianMotion";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

// The old 380svh desktop / 360svh phone journey occupies the first 69% of
// the extended sticky journey. This keeps every accepted earlier beat at
// approximately the same physical scroll distance after adding the descent.
export const chapterTimeline = {
  legacyEnd: 0.69,
  riverLocalEnd: 0.56,
  handoffStart: 0.42,
  handoffEnd: 0.54,
  crocodilianStart: 0.52,
  crocodilianSpan: 0.44,
  splitStart: 0.655,
  splitHandoffEnd: 0.705,
} as const;

export type ChapterCopy =
  "river" | "giants" | "silent" | "predator" | "jaws" | "between" | "beneath";

export function chapterScrollProgress(section: HTMLElement) {
  const rect = section.getBoundingClientRect();
  return clamp(-rect.top / Math.max(1, rect.height - innerHeight));
}

export function sampleRiverChapter(progress: number) {
  const p = clamp(progress);
  const legacyProgress = clamp(p / chapterTimeline.legacyEnd);
  const riverProgress = clamp(legacyProgress / chapterTimeline.riverLocalEnd);
  const crocodilianProgress = clamp(
    (legacyProgress - chapterTimeline.crocodilianStart) /
      chapterTimeline.crocodilianSpan,
  );
  const handoff = smooth(
    (legacyProgress - chapterTimeline.handoffStart) /
      (chapterTimeline.handoffEnd - chapterTimeline.handoffStart),
  );
  const splitProgress = clamp(
    (p - chapterTimeline.splitStart) / (1 - chapterTimeline.splitStart),
  );
  const splitHandoffPosition = clamp(
    (p - chapterTimeline.splitStart) /
      (chapterTimeline.splitHandoffEnd - chapterTimeline.splitStart),
  );
  const splitHandoff = smooth(splitHandoffPosition);
  const descentProgress = smooth((p - 0.815) / 0.1);
  const crocodilian = sampleCrocodilian(crocodilianProgress);
  const copy: ChapterCopy =
    p >= 0.905
      ? "beneath"
      : p >= 0.68
        ? "between"
        : legacyProgress < 0.18
          ? "river"
          : legacyProgress < 0.48
            ? "giants"
            : crocodilian.beat === "jaws"
              ? "jaws"
              : crocodilian.beat === "predator" ||
                  crocodilian.beat === "approach"
                ? "predator"
                : "silent";
  const copyOpacity =
    legacyProgress >= chapterTimeline.handoffStart &&
    legacyProgress <= chapterTimeline.handoffEnd
      ? Math.abs(2 * handoff - 1)
      : p >= chapterTimeline.splitStart && p < 0.715
        ? p < 0.68
          ? 1 - smooth((p - chapterTimeline.splitStart) / 0.025)
          : smooth((p - 0.68) / 0.035)
        : 1;
  return {
    progress: p,
    legacyProgress,
    riverProgress,
    crocodilianProgress,
    handoff,
    splitProgress,
    splitHandoff,
    descentProgress,
    copy,
    copyOpacity,
    crocodilian,
  };
}
