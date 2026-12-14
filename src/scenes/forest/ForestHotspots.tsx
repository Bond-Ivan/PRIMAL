import { useLayoutEffect, useRef, type RefObject } from "react";
import { forestNotes, type NoteId } from "../dawn/exploration/content";
import { isOpaqueAt } from "../dawn/exploration/occlusion";
import styles from "../dawn/exploration/Exploration.module.scss";

const phaseForNote: Record<string, number> = {
  "forest-dryosaurus-speed": 2,
  "forest-dryosaurus-diet": 2,
  "forest-ornitholestes": 2,
  "forest-glyptops": 3,
  "forest-jurassic-flora": 3,
};
const imageForNote: Record<string, string> = {
  "forest-dryosaurus-speed": "dryosaurus",
  "forest-dryosaurus-diet": "dryosaurus",
  "forest-ornitholestes": "ornitholestes",
  "forest-glyptops": "glyptops",
  "forest-jurassic-flora": "panorama",
};
const anchorForNote: Record<string, [number, number]> = {
  "forest-dryosaurus-speed": [0.45, 0.69],
  "forest-dryosaurus-diet": [0.12, 0.18],
  "forest-ornitholestes": [0.38, 0.42],
  "forest-glyptops": [0.54, 0.42],
  "forest-jurassic-flora": [0.83, 0.34],
};

export function ForestHotspots({
  viewportRef,
  phase,
  active,
  discovered,
  onSelect,
}: {
  viewportRef: RefObject<HTMLDivElement | null>;
  phase: number;
  active: boolean;
  discovered: NoteId[];
  onSelect: (id: NoteId, trigger: HTMLButtonElement) => void;
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const layer = layerRef.current;
    if (!viewport || !layer || !active || (phase !== 2 && phase !== 3)) return;
    let frame = 0;
    const draw = () => {
      const bounds = viewport.getBoundingClientRect();
      const fronts = [
        ...viewport.querySelectorAll<HTMLImageElement>(
          "[data-forest-foreground] img",
        ),
      ];
      for (const marker of layer.querySelectorAll<HTMLButtonElement>(
        "[data-hotspot]",
      )) {
        const id = marker.dataset.hotspot!;
        if (phaseForNote[id] !== phase) {
          marker.hidden = true;
          marker.tabIndex = -1;
          continue;
        }
        const image = viewport.querySelector<HTMLImageElement>(
          `[data-forest-object="${imageForNote[id]}"] img`,
        );
        if (!image?.naturalWidth) {
          marker.hidden = true;
          marker.tabIndex = -1;
          continue;
        }
        const rect = image.getBoundingClientRect();
        const [u, v] =
          id === "forest-jurassic-flora" &&
          window.matchMedia("(max-width: 700px)").matches
            ? [0.58, 0.38]
            : anchorForNote[id];
        const cover = imageForNote[id] === "panorama";
        const scale = cover
          ? Math.max(
              rect.width / image.naturalWidth,
              rect.height / image.naturalHeight,
            )
          : Math.min(
              rect.width / image.naturalWidth,
              rect.height / image.naturalHeight,
            );
        const width = image.naturalWidth * scale;
        const height = image.naturalHeight * scale;
        const pointX = rect.left + (rect.width - width) / 2 + width * u;
        const pointY = rect.top + (rect.height - height) / 2 + height * v;
        const x = pointX - bounds.left,
          y = pointY - bounds.top;
        const visible =
          x > 42 &&
          x < bounds.width - 42 &&
          y > 90 &&
          y < bounds.height - 105 &&
          !fronts.some((front) => isOpaqueAt(front, pointX, pointY));
        marker.hidden = !visible;
        marker.tabIndex = visible ? 0 : -1;
        marker.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [active, phase, viewportRef]);
  return (
    <div
      ref={layerRef}
      className={styles.hotspotLayer}
      data-visible={active && (phase === 2 || phase === 3)}
      aria-hidden={!active}
      data-forest-hotspots
    >
      {forestNotes.map((note, index) => (
        <button
          key={note.id}
          type="button"
          className={`${styles.hotspot} ${discovered.includes(note.id) ? styles.discovered : ""}`}
          data-hotspot={note.id}
          aria-label={`Explore ${note.label.toLowerCase()}`}
          hidden={!active || phaseForNote[note.id] !== phase}
          disabled={!active}
          tabIndex={-1}
          style={{ animationDelay: `${index * -0.57}s` }}
          onClick={(event) => onSelect(note.id, event.currentTarget)}
        >
          <span className={styles.hotspotRing} />
          <span className={styles.hotspotCore} />
          <span className={styles.hotspotLabel}>{note.label}</span>
        </button>
      ))}
    </div>
  );
}
