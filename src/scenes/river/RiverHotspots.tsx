import { useEffect, useRef, type RefObject } from "react";
import type { NoteId } from "../dawn/exploration/content";
import { riverNotes } from "../dawn/exploration/content";
import {
  chapterScrollProgress,
  sampleRiverChapter,
} from "./riverChapterTimeline";
import styles from "../dawn/exploration/Exploration.module.scss";

type Point = { x: number; y: number };
type Anchor = {
  id: NoteId;
  triceratops?: Point;
  surface?: Point;
  jaws?: Point;
  split?: Point;
  deep?: Point;
  deepMobile?: Point;
};

// Fractions of each registered source canvas, measured on opaque anatomy.
export const riverAnchors: readonly Anchor[] = [
  { id: "s04-horns", triceratops: { x: 0.44, y: 0.39 } },
  { id: "s04-frill", triceratops: { x: 0.59, y: 0.27 } },
  { id: "s04-beak", triceratops: { x: 0.4, y: 0.7 } },
  {
    id: "s04-eyes",
    surface: { x: 0.326, y: 0.385 },
    jaws: { x: 0.475, y: 0.185 },
  },
  {
    id: "s04-skull-jaws",
    surface: { x: 0.52, y: 0.42 },
    jaws: { x: 0.605, y: 0.245 },
  },
  { id: "s04-teeth", jaws: { x: 0.75, y: 0.27 } },
  {
    id: "s04-armor",
    surface: { x: 0.75, y: 0.36 },
    jaws: { x: 0.39, y: 0.32 },
  },
  { id: "s04-water-air", split: { x: 0.51, y: 0.55 } },
  { id: "s04-ecosystem", split: { x: 0.54, y: 0.75 } },
  { id: "s04-ancient-fish", deep: { x: 0.5, y: 0.5 } },
  { id: "s04-sunlight", deep: { x: 0.54, y: 0.22 } },
  {
    id: "s04-riverbed",
    deep: { x: 0.84, y: 0.78 },
    deepMobile: { x: 0.55, y: 0.78 },
  },
];

const sourceSelector = {
  triceratops: '[data-river-world] [data-river-layer="near"] img:first-child',
  surface:
    '[data-scene="04-crocodilian"] [class*="surfaceFrame"] > img:first-child',
  jaws: '[data-scene="04-crocodilian"] [class*="jawsFrame"] > img:first-child',
  split: "[data-split-image]",
  deep: '[data-underwater-depth] [data-depth-layer="base"]',
} as const;
const deepSelectors: Partial<Record<NoteId, string>> = {
  "s04-ancient-fish": "[data-depth-fish-anchor]",
  "s04-riverbed": '[data-underwater-depth] [data-depth-layer="stones"]',
};

export function RiverHotspots({
  chapterRef,
  active,
  discovered,
  onSelect,
  onEngage,
}: {
  chapterRef: RefObject<HTMLElement | null>;
  active: boolean;
  discovered: NoteId[];
  onSelect: (id: NoteId, trigger: HTMLButtonElement) => void;
  onEngage: (engaged: boolean) => void;
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = layerRef.current;
    const chapter = chapterRef.current;
    if (!layer || !chapter || !active) return;
    let frame = 0;
    const update = () => {
      if (document.hidden) {
        frame = requestAnimationFrame(update);
        return;
      }
      const sample = sampleRiverChapter(chapterScrollProgress(chapter));
      const bounds = chapter
        .querySelector<HTMLElement>("[data-river-viewport]")!
        .getBoundingClientRect();
      const pose: keyof typeof sourceSelector | null =
        sample.progress >= 0.93 && sample.progress < 0.99
          ? "deep"
          : sample.progress >= 0.715 && sample.progress < 0.815
            ? "split"
            : sample.progress >= 0.615 && sample.progress < 0.66
              ? "jaws"
              : sample.progress >= 0.49 && sample.progress < 0.605
                ? "surface"
                : sample.progress >= 0.18 && sample.progress < 0.31
                  ? "triceratops"
                  : null;
      for (const button of layer.querySelectorAll<HTMLButtonElement>(
        "[data-river-hotspot]",
      )) {
        const anchor = riverAnchors.find(
          (item) => item.id === button.dataset.riverHotspot,
        );
        const anchorPoint =
          pose === "deep" && bounds.width <= 900 && anchor?.deepMobile
            ? anchor.deepMobile
            : pose && anchor?.[pose];
        const selector = pose
          ? pose === "deep"
            ? (deepSelectors[button.dataset.riverHotspot as NoteId] ??
              sourceSelector.deep)
            : sourceSelector[pose]
          : null;
        const image =
          selector && anchorPoint
            ? chapter.querySelector<HTMLElement>(selector)
            : null;
        if (
          !anchorPoint ||
          !image ||
          (image instanceof HTMLImageElement &&
            (!image.complete || !image.naturalWidth))
        ) {
          button.hidden = true;
          button.tabIndex = -1;
          continue;
        }
        const imageRect = image.getBoundingClientRect();
        let rawX = imageRect.left + imageRect.width / 2 - bounds.left;
        let rawY = imageRect.top + imageRect.height / 2 - bounds.top;
        if (image instanceof HTMLImageElement) {
          const boxWidth = image.clientWidth;
          const boxHeight = image.clientHeight;
          const sourceScale = Math.max(
            boxWidth / image.naturalWidth,
            boxHeight / image.naturalHeight,
          );
          const imageScale = imageRect.width / boxWidth;
          const contentWidth = image.naturalWidth * sourceScale * imageScale;
          const contentHeight = image.naturalHeight * sourceScale * imageScale;
          rawX =
            imageRect.left +
            (imageRect.width - contentWidth) / 2 +
            anchorPoint.x * contentWidth -
            bounds.left;
          rawY =
            imageRect.top +
            (imageRect.height - contentHeight) / 2 +
            anchorPoint.y * contentHeight -
            bounds.top;
        }
        const x = Math.max(35, Math.min(bounds.width - 35, rawX));
        const y = Math.max(100, Math.min(bounds.height - 165, rawY));
        const visible =
          rawX > -30 &&
          rawX < bounds.width + 30 &&
          rawY > 45 &&
          rawY < bounds.height - 105;
        button.hidden = !visible;
        button.tabIndex = visible ? 0 : -1;
        button.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      layer.dataset.pose = pose ?? "none";
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [active, chapterRef]);

  return (
    <div
      ref={layerRef}
      className={styles.hotspotLayer}
      data-river-hotspots
      data-visible={active}
      aria-hidden={!active}
    >
      {riverAnchors.map(({ id }) => {
        const note = riverNotes.find((item) => item.id === id)!;
        return (
          <button
            key={id}
            className={`${styles.hotspot} ${discovered.includes(id) ? styles.discovered : ""}`}
            data-river-hotspot={id}
            type="button"
            aria-label={`Explore ${note.label.toLowerCase()}`}
            hidden
            disabled={!active}
            tabIndex={-1}
            onPointerEnter={() => onEngage(true)}
            onPointerLeave={() => onEngage(false)}
            onFocus={() => onEngage(true)}
            onBlur={() => onEngage(false)}
            onClick={(event) => onSelect(id, event.currentTarget)}
          >
            <span className={styles.hotspotRing} />
            <span className={styles.hotspotCore} />
            <span className={styles.hotspotLabel}>{note.label}</span>
          </button>
        );
      })}
    </div>
  );
}
