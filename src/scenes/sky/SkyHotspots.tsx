import { skyAnchors } from "./skyHotspotProjection";
import { skyNotes, type NoteId } from "../dawn/exploration/content";
import styles from "../dawn/exploration/Exploration.module.scss";
import skyStyles from "./SkyEnvironment.module.scss";

export function SkyAnchorPoints() {
  return (
    <div className={skyStyles.anchorSpace} aria-hidden="true">
      {skyAnchors.map(({ id }) => (
        <span key={id} data-sky-anchor={id} />
      ))}
    </div>
  );
}

export function SkyHotspots({
  active,
  discovered,
  onSelect,
  onEngage,
}: {
  active: boolean;
  discovered: NoteId[];
  onSelect: (id: NoteId, trigger: HTMLButtonElement) => void;
  onEngage: (engaged: boolean) => void;
}) {
  return (
    <div
      className={skyStyles.hotspotLayer}
      data-sky-hotspots
      data-visible="false"
      aria-hidden={!active}
    >
      {skyAnchors.map(({ id }) => {
        const note = skyNotes.find((entry) => entry.id === id)!;
        return (
          <button
            key={note.id}
            type="button"
            className={`${styles.hotspot} ${discovered.includes(note.id) ? styles.discovered : ""}`}
            data-sky-hotspot={note.id}
            aria-label={`Explore ${note.label.toLowerCase()}`}
            hidden
            tabIndex={-1}
            disabled={!active}
            onPointerEnter={() => onEngage(true)}
            onPointerLeave={() => onEngage(false)}
            onFocus={() => onEngage(true)}
            onBlur={() => onEngage(false)}
            onClick={(event) => onSelect(note.id, event.currentTarget)}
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
