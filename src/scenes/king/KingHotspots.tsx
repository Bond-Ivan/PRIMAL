import { kingNotes, type NoteId } from "../dawn/exploration/content";
import { isOpaqueAt } from "../dawn/exploration/occlusion";
import type { KingRenderer } from "./kingRenderer";
import type { KingCinematicLayout } from "./cinematic-timeline.mjs";
import styles from "../dawn/exploration/Exploration.module.scss";

export const kingAnchors = [
  { id: "s06-skull", source: [330, 245], closeup: [530, 310] },
  { id: "s06-teeth", source: [270, 352], closeup: [420, 470] },
  { id: "s06-vision", source: [429, 194], closeup: [690, 226] },
  { id: "s06-forelimbs", source: [920, 495] },
  { id: "s06-hindlimbs", source: [1240, 645] },
  { id: "s06-tail", source: [1560, 300] },
  { id: "s06-skin", source: [900, 190] },
] as const;

/** Use the positions from the exact mesh frame just rendered. */
export function updateKingHotspots(
  section: HTMLElement,
  viewport: HTMLElement,
  renderer: KingRenderer | null,
  layout: KingCinematicLayout,
  panelOpen: boolean,
) {
  const layer = viewport.querySelector<HTMLElement>("[data-king-hotspots]");
  if (!layer) return;
  const { progress, shot, covered } = layout.cinematic;
  const full = shot === "full" && progress >= 0.87 && !covered;
  const closeup =
    shot === "closeup" && progress >= 0.49 && progress <= 0.54 && !covered;
  const active = !panelOpen && (full || closeup);
  layer.dataset.visible = String(active);
  layer.setAttribute("aria-hidden", String(!active));
  const bounds = viewport.getBoundingClientRect();
  const mobile = bounds.width <= 700;
  const occluders = ["reveal", "ferns", "boulders", "tree"]
    .map((id) =>
      section.querySelector<HTMLImageElement>(`[data-king-layer="${id}"]`),
    )
    .filter((node): node is HTMLImageElement => !!node);
  for (const button of layer.querySelectorAll<HTMLButtonElement>(
    "[data-king-hotspot]",
  )) {
    const anchor = kingAnchors.find(
      (entry) => entry.id === button.dataset.kingHotspot,
    );
    const source =
      closeup && anchor && "closeup" in anchor
        ? anchor.closeup
        : anchor?.source;
    const shotId = closeup ? "closeup" : "master";
    let visible = Boolean(
      active && anchor && source && (full || "closeup" in anchor),
    );
    // At phone scale the head markers converge in the full shot. Skull and
    // vision remain available over the enlarged head in the closeup shot.
    if (
      mobile &&
      full &&
      ["s06-skull", "s06-vision"].includes(button.dataset.kingHotspot || "")
    )
      visible = false;
    if (visible && source) {
      const point = renderer
        ? renderer.project(shotId, source[0], source[1], layout)
        : [
            layout.rects[shotId].x + source[0] * layout.rects[shotId].scale,
            layout.rects[shotId].y + source[1] * layout.rects[shotId].scale,
          ];
      const x = point[0];
      const y = point[1];
      visible =
        Number.isFinite(x) &&
        Number.isFinite(y) &&
        x > 30 &&
        x < bounds.width - 30 &&
        y > (mobile ? 250 : 110) &&
        y < bounds.height - (mobile ? 190 : 180) &&
        // The decorative foreground mask can cover these projected coordinates
        // even while the rendered tail and rear leg are clearly visible.
        (anchor?.id === "s06-tail" ||
          anchor?.id === "s06-hindlimbs" ||
          !occluders.some((image) =>
            isOpaqueAt(image, x + bounds.left, y + bounds.top),
          ));
      button.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) translate(-50%,-50%)`;
      button.dataset.anchorX = x.toFixed(2);
      button.dataset.anchorY = y.toFixed(2);
    }
    button.hidden = !visible;
    button.disabled = !visible;
    button.tabIndex = visible ? 0 : -1;
  }
}

export function KingHotspots({
  discovered,
  onSelect,
}: {
  discovered: NoteId[];
  onSelect: (id: NoteId, trigger: HTMLButtonElement) => void;
}) {
  return (
    <div
      className={styles.hotspotLayer}
      data-king-hotspots
      data-visible="false"
      aria-hidden="true"
    >
      {kingAnchors.map(({ id }) => {
        const note = kingNotes.find((entry) => entry.id === id)!;
        return (
          <button
            key={id}
            type="button"
            className={`${styles.hotspot} ${discovered.includes(id) ? styles.discovered : ""}`}
            data-king-hotspot={id}
            aria-label={`Explore ${note.label.toLowerCase()}`}
            hidden
            tabIndex={-1}
            onMouseDown={(event) => event.preventDefault()}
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
