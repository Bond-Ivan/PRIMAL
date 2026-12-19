import { useEffect, useRef, type RefObject } from "react";
import { fieldNotes, type NoteId } from "./content";
import { projectAnchor } from "./projection";
import { isOpaqueAt } from "./occlusion";
import styles from "./Exploration.module.scss";

export function HotspotOverlay({
  viewportRef,
  active,
  interactive,
  selectedId,
  discovered,
  onSelect,
}: {
  viewportRef: RefObject<HTMLDivElement | null>;
  active: boolean;
  interactive: boolean;
  selectedId: NoteId | null;
  discovered: NoteId[];
  onSelect: (id: NoteId, trigger: HTMLButtonElement) => void;
}) {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const viewport = viewportRef.current;
    if (!layer || !viewport || !active) return;
    let frame = 0;
    const update = () => {
      const hero = viewport.querySelector<HTMLImageElement>(
        '[data-layer="sauropod-hero"] img',
      );
      const valley = viewport.querySelector<HTMLImageElement>(
        '[data-layer="terrain-surface"] img',
      );
      const bounds = viewport.getBoundingClientRect();
      const markers =
        layer.querySelectorAll<HTMLButtonElement>("[data-hotspot]");
      const mobile = window.matchMedia("(max-width: 700px)").matches;
      const tablet = window.matchMedia("(max-width: 1024px)").matches;
      const panel = document.querySelector<HTMLElement>('[role="dialog"]');
      const panelRect = panel?.getBoundingClientRect();
      const occluders = [
        "tree-massive",
        "canopy-top",
        "fern-left",
        "foreground-right",
        "dew-leaf",
        "extra-leaf",
        "s01-side-rock-vegetation",
        "s01-extreme-foreground-fern",
        "s01-overhanging-branch",
      ]
        .map((id) =>
          viewport.querySelector<HTMLImageElement>(`[data-layer="${id}"] img`),
        )
        .filter((image): image is HTMLImageElement => Boolean(image));
      for (const marker of markers) {
        const note = fieldNotes.find(
          (item) => item.id === marker.dataset.hotspot,
        );
        const tabletAnchor =
          bounds.height > bounds.width
            ? (note?.portraitTabletAnchor ?? note?.tabletAnchor)
            : note?.tabletAnchor;
        const anchor =
          mobile && note?.mobileAnchor
            ? note.mobileAnchor
            : tablet && tabletAnchor
              ? tabletAnchor
              : note?.anchor;
        const image = anchor?.image === "hero" ? hero : valley;
        if (!note || !image || !image.naturalWidth) {
          marker.hidden = true;
          marker.tabIndex = -1;
          continue;
        }
        const objectPositionX =
          parseFloat(getComputedStyle(image).objectPosition) / 100;
        const point = projectAnchor(anchor!, {
          rect: image.getBoundingClientRect(),
          naturalWidth: image.naturalWidth,
          naturalHeight: image.naturalHeight,
          objectPositionX: Number.isFinite(objectPositionX)
            ? objectPositionX
            : 0.5,
        });
        const x = point.x - bounds.left;
        const y = point.y - bounds.top;
        const visible =
          x >= 30 &&
          x <= bounds.width - 30 &&
          y >= 80 &&
          y <= bounds.height - 88 &&
          (!selectedId || selectedId === note.id) &&
          !(
            panelRect &&
            point.x >= panelRect.left &&
            point.x <= panelRect.right &&
            point.y >= panelRect.top &&
            point.y <= panelRect.bottom
          ) &&
          !occluders.some((front) => {
            const moving = front.closest<HTMLElement>("[data-scroll-layer]");
            if (
              moving &&
              (getComputedStyle(moving).visibility === "hidden" ||
                Number(getComputedStyle(moving).opacity) < 0.85)
            )
              return false;
            return isOpaqueAt(front, point.x, point.y);
          }) &&
          (anchor?.image !== "valley" ||
            !hero ||
            !isOpaqueAt(hero, point.x, point.y));
        marker.hidden = !visible;
        marker.tabIndex = visible && interactive ? 0 : -1;
        marker.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [active, interactive, selectedId, viewportRef]);

  return (
    <div
      ref={layerRef}
      className={styles.hotspotLayer}
      aria-hidden={!interactive}
      data-visible={active}
      data-hotspot-overlay
    >
      {fieldNotes.map((note, index) => (
        <button
          key={note.id}
          className={`${styles.hotspot} ${discovered.includes(note.id) ? styles.discovered : ""} ${selectedId === note.id ? styles.selected : ""}`}
          data-hotspot={note.id}
          type="button"
          aria-label={`Explore ${note.label.toLowerCase()}`}
          disabled={!interactive}
          tabIndex={active && interactive ? 0 : -1}
          hidden={!active}
          style={{ animationDelay: `${index * -0.57}s` }}
          onClick={(event) => {
            event.currentTarget.focus();
            onSelect(note.id, event.currentTarget);
          }}
        >
          <span className={styles.hotspotRing} />
          <span className={styles.hotspotCore} />
          <span className={styles.hotspotLabel}>{note.label}</span>
        </button>
      ))}
    </div>
  );
}
