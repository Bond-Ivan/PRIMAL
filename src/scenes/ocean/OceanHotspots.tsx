import { oceanNotes, type NoteId } from "../dawn/exploration/content";
import { isOpaqueAt } from "../dawn/exploration/occlusion";
import styles from "../dawn/exploration/Exploration.module.scss";
import { mosasaurConfig } from "./mosasaurPose";
import type { MosasaurRenderer } from "./mosasaurRenderer";

export const oceanAnchors = [
  { id: "s05-jaws", source: [570, 276] },
  { id: "s05-teeth", source: [240, 350] },
  { id: "s05-flippers", source: [1130, 570] },
  { id: "s05-tail", source: [2030, 130] },
  { id: "s05-breathing", source: [875, 210] },
] as const;

const mobileOffsets: Partial<Record<NoteId, [number, number]>> = {
  "s05-jaws": [-60, -50],
  "s05-teeth": [-80, 40],
  "s05-flippers": [24, 70],
  "s05-breathing": [50, -52],
};

export function oceanMuseumState(
  progress: number,
  sectionBottom: number,
  height: number,
) {
  const stable = sectionBottom > height * 0.58;
  return {
    ancient: stable && progress >= 0.045 && progress <= 0.22,
    leviathan: stable && progress >= 0.83,
  };
}

/** Project current mesh vertices through the same Canvas and camera used to draw them. */
export function updateOceanHotspots(
  section: HTMLElement,
  renderer: MosasaurRenderer | null,
  progress: number,
  panelOpen: boolean,
) {
  const viewport = section.querySelector<HTMLElement>("[data-ocean-viewport]");
  const layer = section.querySelector<HTMLElement>("[data-ocean-hotspots]");
  if (!viewport || !layer) return;
  const bounds = viewport.getBoundingClientRect();
  const state = oceanMuseumState(
    progress,
    section.getBoundingClientRect().bottom,
    bounds.height,
  );
  const mode = panelOpen
    ? "none"
    : state.leviathan
      ? "leviathan"
      : state.ancient
        ? "ancient"
        : "none";
  const active = mode !== "none";
  layer.dataset.visible = String(active);
  layer.dataset.mode = mode;
  layer.setAttribute("aria-hidden", String(!active));
  if (!active) {
    for (const button of layer.querySelectorAll<HTMLButtonElement>(
      "[data-ocean-hotspot]",
    )) {
      button.hidden = true;
      button.disabled = true;
      button.tabIndex = -1;
    }
    return;
  }
  const mobile = bounds.width <= 700;
  const animal = section.querySelector<HTMLElement>(
    '[data-ocean-layer="mosasaur"]',
  );
  const rigActive = animal?.dataset.rigActive === "true" && renderer;
  const image = animal?.querySelector<HTMLImageElement>("img");
  const canvas = animal?.querySelector<HTMLCanvasElement>("[data-ocean-rig]");
  const imageRect = image?.getBoundingClientRect();
  const rigRect = canvas?.getBoundingClientRect();
  const rocks = ["midground", "rockLeft", "rockRight"]
    .map((id) =>
      section.querySelector<HTMLImageElement>(`[data-ocean-layer="${id}"] img`),
    )
    .filter((item): item is HTMLImageElement => !!item);
  for (const button of layer.querySelectorAll<HTMLButtonElement>(
    "[data-ocean-hotspot]",
  )) {
    const id = button.dataset.oceanHotspot as NoteId;
    const anchor = oceanAnchors.find((entry) => entry.id === id);
    let screenX: number;
    let screenY: number;
    if (id === "s05-ocean" && mode === "ancient") {
      screenX = bounds.left + bounds.width * (mobile ? 0.72 : 0.77);
      screenY = bounds.top + bounds.height * (mobile ? 0.63 : 0.58);
    } else if (anchor && mode === "leviathan" && rigActive && rigRect) {
      const point = renderer.projectSourcePoint(
        anchor.source[0],
        anchor.source[1],
      );
      if (!point) {
        button.hidden = true;
        continue;
      }
      screenX =
        rigRect.left +
        (point[0] / mosasaurConfig.texture.size[0]) * rigRect.width;
      screenY =
        rigRect.top +
        (point[1] / mosasaurConfig.texture.size[1]) * rigRect.height;
    } else if (anchor && mode === "leviathan" && imageRect) {
      screenX = imageRect.left + (anchor.source[0] / 2172) * imageRect.width;
      screenY = imageRect.top + (anchor.source[1] / 724) * imageRect.height;
    } else {
      button.hidden = true;
      button.disabled = true;
      button.tabIndex = -1;
      continue;
    }
    const x = screenX - bounds.left;
    const y = screenY - bounds.top;
    const safe =
      x > 29 &&
      x < bounds.width - 29 &&
      y > (mobile ? 270 : 120) &&
      y < bounds.height - (mobile ? 104 : 122);
    const blocked =
      id !== "s05-ocean" &&
      rocks.some((rock) => isOpaqueAt(rock, screenX, screenY));
    const visible = safe && !blocked;
    const offset =
      mobile && mode === "leviathan" ? mobileOffsets[id] : undefined;
    const buttonX = offset
      ? Math.max(27, Math.min(bounds.width - 27, x + offset[0]))
      : x;
    const buttonY = offset
      ? Math.max(275, Math.min(bounds.height - 109, y + offset[1]))
      : y;
    button.hidden = !visible;
    button.disabled = !visible;
    button.tabIndex = visible ? 0 : -1;
    button.dataset.anchorX = x.toFixed(2);
    button.dataset.anchorY = y.toFixed(2);
    button.dataset.oceanOffset = String(Boolean(offset));
    button.style.setProperty(
      "--ocean-leader-length",
      `${Math.hypot(x - buttonX, y - buttonY).toFixed(2)}px`,
    );
    button.style.setProperty(
      "--ocean-leader-angle",
      `${Math.atan2(y - buttonY, x - buttonX)}rad`,
    );
    button.style.transform = `translate3d(${buttonX.toFixed(2)}px,${buttonY.toFixed(2)}px,0) translate(-50%,-50%)`;
  }
}

export function OceanHotspots({
  discovered,
  onSelect,
  onEngage,
}: {
  discovered: NoteId[];
  onSelect: (id: NoteId, trigger: HTMLButtonElement) => void;
  onEngage: (engaged: boolean) => void;
}) {
  return (
    <div
      className={styles.hotspotLayer}
      data-ocean-hotspots
      data-visible="false"
      aria-hidden="true"
    >
      {[...oceanAnchors.map((entry) => entry.id), "s05-ocean" as const].map(
        (id) => {
          const note = oceanNotes.find((entry) => entry.id === id)!;
          return (
            <button
              key={id}
              type="button"
              className={`${styles.hotspot} ${discovered.includes(id) ? styles.discovered : ""}`}
              data-ocean-hotspot={id}
              aria-label={`Explore ${note.label.toLowerCase()}`}
              hidden
              tabIndex={-1}
              onPointerEnter={() => onEngage(true)}
              onPointerLeave={() => onEngage(false)}
              onMouseDown={(event) => event.preventDefault()}
              onFocus={() => onEngage(true)}
              onBlur={() => onEngage(false)}
              onClick={(event) => onSelect(id, event.currentTarget)}
            >
              <span className={styles.hotspotRing} />
              <span className={styles.hotspotCore} />
              <span className={styles.hotspotLabel}>{note.label}</span>
            </button>
          );
        },
      )}
    </div>
  );
}
