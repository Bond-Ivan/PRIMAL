import { useTranslation } from "react-i18next";
import styles from "./Exploration.module.scss";

function CompareIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 18h18M5 5v10m7-7v7m7-12v12M3 16h4m3 0h4m3 0h4"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function JournalIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 15h13M8 7h7M8 11h7"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function ExplorationActions({
  visible,
  discoveries,
  onNote,
  onCompare,
  onJournal,
  total = 4,
  compareHint = "See a giant next to a human.",
  heading = "EXPLORE THE SCENE",
  hint = "Select a highlighted point to learn more.",
  variant,
  notes,
  onNoteSelect,
}: {
  visible: boolean;
  discoveries: number;
  onNote: () => void;
  onCompare: () => void;
  onJournal: () => void;
  total?: number;
  compareHint?: string;
  heading?: string;
  hint?: string;
  variant?: "sky" | "river" | "ocean" | "king";
  notes?: readonly { id: string; label: string }[];
  onNoteSelect?: (id: string, trigger: HTMLButtonElement) => void;
}) {
  const { i18n } = useTranslation();
  return (
    <div
      className={`${styles.explorationActions} ${variant ? styles.wideActions : ""} ${variant === "king" ? styles.kingActions : ""} ${visible ? styles.actionsVisible : ""}`}
      aria-hidden={!visible}
      data-exploration-actions
      data-sky-museum-actions={variant === "sky" ? "" : undefined}
      data-river-museum-actions={variant === "river" ? "" : undefined}
      data-ocean-museum-actions={variant === "ocean" ? "" : undefined}
      data-king-museum-actions={variant === "king" ? "" : undefined}
    >
      <div className={styles.exploreHint}>
        <strong>{heading}</strong>
        <span>{hint}</span>
        {variant && (
          <small>
            {discoveries} / {total} discoveries
          </small>
        )}
      </div>
      <div className={styles.actionRow}>
        <button
          className={`${styles.actionButton} ${styles.noteAction}`}
          type="button"
          aria-label="Field Notes"
          tabIndex={visible ? 0 : -1}
          onClick={onNote}
        >
          <JournalIcon />
          <span>
            <strong className={styles.desktopLabel}>FIELD NOTES</strong>
            <strong className={styles.mobileLabel}>NOTES</strong>
          </span>
        </button>
        <button
          className={styles.actionButton}
          type="button"
          aria-label="Compare Scale"
          tabIndex={visible ? 0 : -1}
          onClick={onCompare}
        >
          <CompareIcon />
          <span>
            <strong className={styles.desktopLabel}>COMPARE SCALE</strong>
            <strong className={styles.mobileLabel}>COMPARE</strong>
            <small>{compareHint}</small>
          </span>
        </button>
        <button
          className={styles.actionButton}
          type="button"
          aria-label="Expedition Journal"
          tabIndex={visible ? 0 : -1}
          onClick={onJournal}
        >
          <JournalIcon />
          <span>
            <strong className={styles.desktopLabel}>EXPEDITION JOURNAL</strong>
            <strong className={styles.mobileLabel}>JOURNAL</strong>
            <small>
              {discoveries} / {total} discoveries in this chapter
            </small>
          </span>
        </button>
      </div>
      {notes && onNoteSelect && (
        <details className={styles.mobileDiscoveryList} data-lenis-prevent>
          <summary>
            {variant === "river" || variant === "ocean" || variant === "king"
              ? "Field notes"
              : "Anatomical discoveries"}{" "}
            · {notes.length}
            {i18n.language === "en" &&
              (notes.length === 1 ? " note" : " notes")}
          </summary>
          <div>
            {notes.map((note) => (
              <button
                key={note.id}
                type="button"
                tabIndex={visible ? 0 : -1}
                onClick={(event) => onNoteSelect(note.id, event.currentTarget)}
              >
                {note.label}
              </button>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
