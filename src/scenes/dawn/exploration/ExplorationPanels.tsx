import { chapterCount } from "../../../config/scenes";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { noteArtwork } from "./assets";
import {
  fieldNotes,
  forestNotes,
  skyNotes,
  riverNotes,
  oceanNotes,
  kingNotes,
  type FieldNoteContent,
  type NoteId,
} from "./content";
import { InteractiveIllustration } from "./InteractiveIllustration";
import { MuseumDialog } from "./MuseumDialog";
import { ScaleComparison } from "./ScaleComparison";
import styles from "./Exploration.module.scss";

export type ActivePanel = "note" | "compare" | "journal" | null;
type OpenPanel = Exclude<ActivePanel, null>;

function FieldNotePanel({
  selectedId,
  motionDisabled,
  notes,
}: {
  selectedId: NoteId;
  motionDisabled: boolean;
  notes: readonly FieldNoteContent[];
}) {
  const index = notes.findIndex((entry) => entry.id === selectedId);
  const note = notes[index] || notes[0];
  useEffect(() => {
    for (const adjacent of [notes[index - 1], notes[index + 1]]) {
      if (!adjacent) continue;
      const image = new Image();
      image.src = noteArtwork[adjacent.id].full;
      if (typeof image.decode === "function")
        void image.decode().catch(() => undefined);
    }
  }, [index, notes]);
  return (
    <article
      className={styles.notePanel}
      data-panel="note"
      data-note-id={note.id}
    >
      <p className={styles.panelEyebrow}>
        <span data-reveal>
          FIELD NOTE {String(index + 1).padStart(2, "0")} /{" "}
          {String(notes.length).padStart(2, "0")}
        </span>
        <span data-reveal> · {note.category}</span>
      </p>
      <InteractiveIllustration
        noteId={note.id}
        category={note.category}
        motionDisabled={motionDisabled}
      />
      <h3 data-reveal>{note.title}</h3>
      {note.summary && (
        <p className={styles.panelSubhead} data-reveal>
          {note.summary}
        </p>
      )}
      <p className={styles.noteText} data-reveal>
        {note.text}
      </p>
      <div className={styles.noteSources} data-reveal>
        <span>Sources</span>
        {note.sources.map((source) => (
          <a
            key={source.url}
            href={source.url}
            target="_blank"
            rel="noreferrer"
          >
            {source.label}
          </a>
        ))}
      </div>
      {note.id === "forest-ornitholestes" && (
        <p className={styles.noteText} data-reveal>
          Feathering and colour are artistic reconstructions.
        </p>
      )}
      <p className={styles.savedState} data-reveal>
        ✓ Saved to journal
      </p>
    </article>
  );
}

function JournalPanel({
  discovered,
  exploredChapters,
  onOpenNote,
  notes,
  chapter,
  chapterTitle,
}: {
  discovered: NoteId[];
  exploredChapters: number;
  onOpenNote: (id: NoteId) => void;
  notes: readonly FieldNoteContent[];
  chapter: number;
  chapterTitle: string;
}) {
  const savedNotes = notes.filter((note) => discovered.includes(note.id));
  const otherNotes = [
    ...fieldNotes,
    ...forestNotes,
    ...skyNotes,
    ...riverNotes,
    ...oceanNotes,
    ...kingNotes,
  ].filter(
    (note) =>
      !notes.some((current) => current.id === note.id) &&
      discovered.includes(note.id),
  );
  const [fill, setFill] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      setFill((savedNotes.length / notes.length) * 100),
    );
    return () => cancelAnimationFrame(frame);
  }, [savedNotes.length, notes.length]);
  return (
    <div className={styles.journalPanel} data-panel="journal">
      <p className={styles.panelEyebrow} data-reveal>
        EXPEDITION JOURNAL / CHAPTER {String(chapter).padStart(2, "0")}
      </p>
      <h3 data-reveal>Your discoveries</h3>
      <p className={styles.panelSubhead} data-reveal>
        {chapterTitle} · {chapter >= 3 ? "The Cretaceous" : "The Jurassic"}
      </p>
      <div className={styles.journalProgress} data-reveal>
        <p className={styles.journalCount} aria-live="polite">
          <strong>{savedNotes.length}</strong> / {notes.length}{" "}
          <span>FIELD NOTES COLLECTED</span>
        </p>
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-label="Chapter discoveries"
          aria-valuenow={savedNotes.length}
          aria-valuemin={0}
          aria-valuemax={notes.length}
        >
          <span style={{ width: `${fill}%` }} />
        </div>
      </div>
      <ol className={styles.journalList}>
        {notes.map((entry, index) => {
          const saved = discovered.includes(entry.id);
          return (
            <li key={entry.id} data-reveal data-discovered={saved}>
              <button type="button" onClick={() => onOpenNote(entry.id)}>
                <span className={styles.journalThumb}>
                  {saved ? (
                    <img
                      src={noteArtwork[entry.id].thumbnail}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  )}
                </span>
                <span className={styles.journalEntryCopy}>
                  <small>
                    {String(index + 1).padStart(2, "0")} / {entry.category}
                  </small>
                  <strong>{entry.title}</strong>
                </span>
                <small className={styles.journalStatus}>
                  {saved ? "Saved" : "Not yet discovered"}
                </small>
              </button>
            </li>
          );
        })}
      </ol>
      {otherNotes.length > 0 && (
        <>
          <p className={styles.panelSubhead} data-reveal>
            Other chapters · Saved field notes
          </p>
          <ol className={styles.journalList}>
            {otherNotes.map((entry) => (
              <li key={entry.id} data-reveal data-discovered="true">
                <button type="button" onClick={() => onOpenNote(entry.id)}>
                  <span className={styles.journalThumb}>
                    <img
                      src={noteArtwork[entry.id].thumbnail}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className={styles.journalEntryCopy}>
                    <small>
                      {String(entry.chapter).padStart(2, "0")} /{" "}
                      {entry.category}
                    </small>
                    <strong>{entry.title}</strong>
                  </span>
                  <small className={styles.journalStatus}>Saved</small>
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
      <p className={styles.journalMessage} data-reveal>
        {savedNotes.length === notes.length
          ? "All discoveries collected."
          : "Keep exploring."}
      </p>
      <p className={styles.routeProgress} data-reveal>
        Chapters explored{" "}
        <strong>
          {exploredChapters} / {chapterCount}
        </strong>
      </p>
    </div>
  );
}

export function ExplorationPanels({
  panel,
  selectedId,
  discovered,
  exploredChapters,
  closing,
  motionDisabled,
  onClose,
  onClosed,
  onOpenNote,
  notes = fieldNotes,
  chapter = 1,
  chapterTitle = "Dawn of Titans",
  compareContent,
}: {
  panel: OpenPanel;
  selectedId: NoteId;
  discovered: NoteId[];
  exploredChapters: number;
  closing: boolean;
  motionDisabled: boolean;
  onClose: () => void;
  onClosed: () => void;
  onOpenNote: (id: NoteId) => void;
  notes?: readonly FieldNoteContent[];
  chapter?: number;
  chapterTitle?: string;
  compareContent?: ReactNode;
}) {
  const [shown, setShown] = useState({ panel, selectedId });
  const contentRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (
      closing ||
      (shown.panel === panel &&
        (panel !== "note" || shown.selectedId === selectedId))
    )
      return;
    if (motionDisabled || !contentRef.current) {
      setShown({ panel, selectedId });
      return;
    }
    const tween = gsap.to(contentRef.current, {
      opacity: 0,
      y: -8,
      duration: 0.12,
      ease: "power2.in",
      onComplete: () => setShown({ panel, selectedId }),
    });
    return () => {
      tween.kill();
    };
  }, [closing, motionDisabled, panel, selectedId, shown]);

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (content.parentElement) content.parentElement.scrollTop = 0;
    if (motionDisabled) {
      gsap.set(content, { opacity: 1, y: 0 });
      gsap.set(content.querySelectorAll("[data-reveal]"), { opacity: 1, y: 0 });
      return;
    }
    gsap.set(content.querySelectorAll("[data-reveal]"), { opacity: 1, y: 0 });
    const tween = gsap.fromTo(
      content,
      { opacity: 0, y: 8 },
      {
        opacity: 1,
        y: 0,
        duration: 0.22,
        ease: "power2.out",
      },
    );
    return () => {
      tween.kill();
    };
  }, [shown, motionDisabled]);

  const title =
    shown.panel === "note"
      ? "Field Note"
      : shown.panel === "compare"
        ? "Compare Scale"
        : "Expedition Journal";
  const shownNotes = forestNotes.some((entry) => entry.id === shown.selectedId)
    ? forestNotes
    : skyNotes.some((entry) => entry.id === shown.selectedId)
      ? skyNotes
      : riverNotes.some((entry) => entry.id === shown.selectedId)
        ? riverNotes
        : oceanNotes.some((entry) => entry.id === shown.selectedId)
          ? oceanNotes
          : kingNotes.some((entry) => entry.id === shown.selectedId)
            ? kingNotes
            : fieldNotes;
  const noteIndex = shownNotes.findIndex(
    (entry) => entry.id === shown.selectedId,
  );
  const footer = (
    <>
      {shown.panel === "note" && (
        <div className={styles.panelNavigation} data-reveal>
          <button
            type="button"
            disabled={noteIndex === 0}
            onClick={() => onOpenNote(shownNotes[noteIndex - 1].id)}
          >
            <span aria-hidden="true">←</span> Previous
          </button>
          <button
            type="button"
            disabled={noteIndex === shownNotes.length - 1}
            onClick={() => onOpenNote(shownNotes[noteIndex + 1].id)}
          >
            Next <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
      <button
        className={styles.backToScene}
        type="button"
        onClick={onClose}
        data-reveal
      >
        Back to scene <span aria-hidden="true">↗</span>
      </button>
    </>
  );
  return (
    <MuseumDialog
      title={title}
      kind={shown.panel}
      closing={closing}
      motionDisabled={motionDisabled}
      onClose={onClose}
      onClosed={onClosed}
      footer={footer}
    >
      <div
        ref={contentRef}
        className={styles.panelContent}
        data-panel-state={
          shown.panel === panel &&
          (panel !== "note" || shown.selectedId === selectedId)
            ? "open"
            : "switching"
        }
      >
        {shown.panel === "note" && (
          <FieldNotePanel
            selectedId={shown.selectedId}
            motionDisabled={motionDisabled}
            notes={shownNotes}
          />
        )}
        {shown.panel === "compare" && (
          <div data-panel="compare">
            {compareContent ?? <ScaleComparison />}
          </div>
        )}
        {shown.panel === "journal" && (
          <JournalPanel
            discovered={discovered}
            exploredChapters={exploredChapters}
            onOpenNote={onOpenNote}
            notes={notes}
            chapter={chapter}
            chapterTitle={chapterTitle}
          />
        )}
      </div>
    </MuseumDialog>
  );
}
