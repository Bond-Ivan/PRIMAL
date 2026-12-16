import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Link, useLocation } from "react-router-dom";
import { scenes } from "../config/scenes";
import { usePreferences } from "../features/preferences";
import { noteArtwork } from "../scenes/dawn/exploration/assets";
import {
  fieldNotes,
  forestNotes,
  skyNotes,
  riverNotes,
  oceanNotes,
  kingNotes,
  type FieldNoteContent,
  type NoteId,
} from "../scenes/dawn/exploration/content";
import { MuseumDialog } from "../scenes/dawn/exploration/MuseumDialog";
import { useDiscoveryProgress } from "../scenes/dawn/exploration/progress";
import { exhibitArt } from "./exhibits";
import { SpeciesScale } from "./SpeciesScale";
import { speciesRegistry, type SpeciesEntry } from "./species";
import { RiverLandscape } from "../scenes/river/RiverLandscape";
import styles from "./Species.module.scss";

const allNotes = [
  ...fieldNotes,
  ...forestNotes,
  ...skyNotes,
  ...riverNotes,
  ...oceanNotes,
  ...kingNotes,
];
const noteById = new Map(allNotes.map((note) => [note.id, note]));
const pad = (value: number) => String(value).padStart(2, "0");

export function notesForSpecies(entry: SpeciesEntry): FieldNoteContent[] {
  return entry.discoveryIds.map((id) => {
    const note = noteById.get(id);
    if (!note) throw new Error(`Missing Field Note ${id}`);
    return note;
  });
}

function ScientificName({ entry }: { entry: SpeciesEntry }) {
  return entry.taxonRank === "genus" || entry.taxonRank === "species" ? (
    <i>{entry.scientificName}</i>
  ) : (
    <>{entry.scientificName}</>
  );
}

function GeologicalTime({ entry }: { entry: SpeciesEntry }) {
  const jurassic = entry.period === "Late Jurassic";
  return (
    <div className={styles.time} data-period={entry.period}>
      <div className={styles.timeLine} aria-hidden="true">
        <span data-active={jurassic}>JURASSIC</span>
        <span data-active={!jurassic}>CRETACEOUS</span>
      </div>
      <p>
        <strong>{entry.period}</strong>
        {entry.temporalRange && <span> · {entry.temporalRange}</span>}
      </p>
      <small>
        Schematic geological guide · not a scaled range for this taxon
      </small>
    </div>
  );
}

function NoteDialog({
  note,
  notes,
  closing,
  motionDisabled,
  onChoose,
  onClose,
  onClosed,
}: {
  note: FieldNoteContent;
  notes: readonly FieldNoteContent[];
  closing: boolean;
  motionDisabled: boolean;
  onChoose: (id: NoteId) => void;
  onClose: () => void;
  onClosed: () => void;
}) {
  const index = notes.findIndex((entry) => entry.id === note.id);
  const art = noteArtwork[note.id];
  useEffect(() => {
    const body = document.querySelector<HTMLElement>(
      "[data-museum-dialog] [data-dialog-body]",
    );
    if (body) body.scrollTop = 0;
  }, [note.id]);
  return (
    <MuseumDialog
      title="Field Note"
      kind="note"
      closing={closing}
      motionDisabled={motionDisabled}
      onClose={onClose}
      onClosed={onClosed}
      footer={
        <div className={styles.noteFooter}>
          <button
            type="button"
            disabled={index <= 0}
            onClick={() => onChoose(notes[index - 1].id)}
          >
            ← Previous
          </button>
          <button
            type="button"
            disabled={index >= notes.length - 1}
            onClick={() => onChoose(notes[index + 1].id)}
          >
            Next →
          </button>
          <button type="button" onClick={onClose}>
            Back to exhibit ↗
          </button>
        </div>
      }
    >
      <article className={styles.noteContent} data-note-id={note.id}>
        <p className={styles.kicker} data-reveal>
          Field Note {pad(index + 1)} / {pad(notes.length)} · {note.category}
        </p>
        <figure className={styles.noteArt} data-note-art={note.id} data-reveal>
          <img
            src={art.full}
            alt={art.alt}
            style={{
              objectPosition: note.id.startsWith("s03-")
                ? (
                    {
                      "s03-cranial-crest": "38% 40%",
                      "s03-wing-anatomy": "72% 55%",
                      "s03-flight": "52% 50%",
                      "s03-diet": "44% 42%",
                      "s03-wingspan": "50% 60%",
                    } as Record<string, string>
                  )[note.id]
                : undefined,
            }}
          />
          <figcaption>
            ARTISTIC RECONSTRUCTION / {note.category.toUpperCase()}
          </figcaption>
        </figure>
        <h3 data-reveal>{note.title}</h3>
        {note.summary && (
          <p className={styles.noteSummary} data-reveal>
            {note.summary}
          </p>
        )}
        <p className={styles.noteText} data-reveal>
          {note.text}
        </p>
        <div className={styles.noteSources} data-reveal>
          <span>Scientific sources</span>
          {note.sources.map((source) => (
            <a
              key={source.url}
              href={source.url}
              target="_blank"
              rel="noreferrer"
            >
              {source.label} ↗
            </a>
          ))}
        </div>
        <p className={styles.noteSaved} data-reveal>
          ✓ Saved to Expedition Journal
        </p>
      </article>
    </MuseumDialog>
  );
}

export function SpeciesDetails({ entry }: { entry: SpeciesEntry }) {
  const location = useLocation();
  const archiveQuery = new URLSearchParams(location.search).get("archive");
  const archiveHref = `/archive${archiveQuery ? `?${archiveQuery}#collection` : ""}`;
  const art = exhibitArt[entry.id];
  const chapter = scenes.find((scene) => scene.id === entry.chapterIds[0])!;
  const index = speciesRegistry.findIndex((item) => item.id === entry.id);
  const previous =
    speciesRegistry[
      (index - 1 + speciesRegistry.length) % speciesRegistry.length
    ];
  const next = speciesRegistry[(index + 1) % speciesRegistry.length];
  const notes = useMemo(() => notesForSpecies(entry), [entry]);
  const anatomyNotes = art.anatomyNoteIds
    .map((id) => noteById.get(id)!)
    .filter(Boolean);
  const habitatNote = art.habitatNoteId
    ? noteById.get(art.habitatNoteId)
    : undefined;
  const { progress, discover } = useDiscoveryProgress();
  const { motionEnabled, quality } = usePreferences();
  const [selectedId, setSelectedId] = useState<NoteId | null>(null);
  const [closing, setClosing] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const saved = notes.filter((note) =>
    progress.discoveredNoteIds.includes(note.id),
  ).length;
  const selected = selectedId ? noteById.get(selectedId) : undefined;
  const motionDisabled =
    !motionEnabled ||
    quality !== "full" ||
    (typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [entry.slug]);
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${entry.displayName} — PRIMAL`;
    return () => {
      document.title = previousTitle;
    };
  }, [entry.displayName]);
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || motionDisabled) return;
    const move = (event: PointerEvent) => {
      const box = hero.getBoundingClientRect();
      hero.style.setProperty(
        "--pointer-x",
        `${((event.clientX - box.left) / box.width - 0.5) * 2}`,
      );
      hero.style.setProperty(
        "--pointer-y",
        `${((event.clientY - box.top) / box.height - 0.5) * 2}`,
      );
    };
    const reset = () => {
      hero.style.setProperty("--pointer-x", "0");
      hero.style.setProperty("--pointer-y", "0");
    };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      reset();
    };
  }, [motionDisabled, entry.id]);

  const openNote = (id: NoteId, trigger?: HTMLElement) => {
    if (trigger) triggerRef.current = trigger;
    discover(id);
    setSelectedId(id);
    setClosing(false);
  };
  const closeNote = () => setClosing(true);
  const onClosed = () => {
    setSelectedId(null);
    setClosing(false);
    triggerRef.current?.focus({ preventScroll: true });
  };
  const theme = {
    "--exhibit-accent": art.accent,
    "--exhibit-glow": art.glow,
    "--exhibit-shadow": art.shadow,
  } as CSSProperties;

  return (
    <article
      className={styles.species}
      data-species-detail={entry.id}
      data-composition={art.composition}
      style={theme}
    >
      <section
        ref={heroRef}
        className={styles.hero}
        aria-labelledby="species-title"
      >
        <div className={styles.heroEnvironment} aria-hidden="true">
          {entry.id === "triceratops" ? (
            <RiverLandscape />
          ) : (
            <img src={art.environmentImage} alt="" fetchPriority="high" />
          )}
        </div>
        <div className={styles.heroCreature} aria-hidden="true">
          <img src={entry.primaryImage} alt="" fetchPriority="high" />
        </div>
        <div className={styles.heroCopy}>
          <Link to={archiveHref} className={styles.backLink}>
            ← Prehistoric Archive
          </Link>
          <p className={styles.kicker}>
            PRIMAL / EXHIBIT {pad(index + 1)} OF {pad(speciesRegistry.length)}
          </p>
          <h1 id="species-title">
            {entry.id === "tyrannosaurus-rex" ? (
              <>
                Tyrannosaurus
                <br />
                rex
              </>
            ) : (
              entry.displayName
            )}
          </h1>
          <p className={styles.scientific}>
            <ScientificName entry={entry} />
          </p>
          <p className={styles.heroLine}>{art.heroLine}</p>
          <p className={styles.heroDescription}>{entry.description}</p>
          <a href="#scientific-profile" className={styles.scrollCue}>
            Explore the record <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className={styles.heroIndex}>
          {entry.period} <span>·</span> {entry.group}
        </div>
      </section>

      <section
        id="scientific-profile"
        className={styles.profile}
        aria-labelledby="profile-title"
      >
        <div className={styles.sectionIntro}>
          <p className={styles.kicker}>01 / Scientific profile</p>
          <h2 id="profile-title">
            A life in <em>context.</em>
          </h2>
          <p>
            Classification, time and place describe what the fossil record
            supports. Unmeasured details remain open questions.
          </p>
        </div>
        <div className={styles.facts}>
          <div>
            <span>Scientific name</span>
            <strong>
              <ScientificName entry={entry} />
            </strong>
          </div>
          <div>
            <span>Scientific group</span>
            <strong>{entry.group}</strong>
          </div>
          <div>
            <span>Geological period</span>
            <strong>{entry.period}</strong>
          </div>
          <div>
            <span>Habitat</span>
            <strong>{entry.habitat}</strong>
          </div>
          {entry.diet && (
            <div>
              <span>Diet</span>
              <strong>{entry.diet}</strong>
            </div>
          )}
          {entry.geographicDistribution && (
            <div>
              <span>Fossil distribution</span>
              <strong>{entry.geographicDistribution}</strong>
            </div>
          )}
          {entry.length && (
            <div>
              <span>Estimated length</span>
              <strong>{entry.length}</strong>
            </div>
          )}
          {entry.height && (
            <div>
              <span>Estimated height</span>
              <strong>{entry.height}</strong>
            </div>
          )}
          {entry.estimatedMass && (
            <div>
              <span>Estimated mass</span>
              <strong>{entry.estimatedMass}</strong>
            </div>
          )}
        </div>
        <GeologicalTime entry={entry} />
      </section>

      <section className={styles.anatomy} aria-labelledby="anatomy-title">
        <div className={styles.sectionIntro}>
          <p className={styles.kicker}>02 / Anatomy & discoveries</p>
          <h2 id="anatomy-title">
            Look <em>closer.</em>
          </h2>
          <p>
            Explore the illustrated anatomy through sourced Field Notes. Markers
            share the source image coordinates; the list below gives access to
            every note.
          </p>
        </div>
        <div className={styles.anatomyFrame}>
          <div
            className={styles.anatomyPlate}
            style={{
              aspectRatio: `${art.anatomyWidth} / ${art.anatomyHeight}`,
            }}
          >
            <img
              src={entry.primaryImage}
              alt={`Full illustrated view of ${entry.displayName} for anatomy exploration`}
              loading="lazy"
              decoding="async"
            />
            {anatomyNotes.map((note, markerIndex) => (
              <button
                key={note.id}
                type="button"
                className={styles.marker}
                data-species-hotspot={note.id}
                style={{
                  left: `${(art.anatomyAnchors?.[note.id]?.x ?? note.anchor.x) * 100}%`,
                  top: `${(art.anatomyAnchors?.[note.id]?.y ?? note.anchor.y) * 100}%`,
                }}
                aria-label={`Open field note: ${note.label}`}
                onClick={(event) => openNote(note.id, event.currentTarget)}
              >
                <span className={styles.markerNumber}>
                  {pad(markerIndex + 1)}
                </span>
                <span className={styles.markerLabel}>{note.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className={styles.noteHeading}>
          <div>
            <p className={styles.kicker}>
              Expedition Journal / {pad(saved)} of {pad(notes.length)} saved
            </p>
            <h3>Field records</h3>
          </div>
          <p role="status" aria-live="polite">
            {saved} of {notes.length} related notes discovered
          </p>
        </div>
        <ol className={styles.noteList}>
          {notes.map((note, noteIndex) => (
            <li
              key={note.id}
              data-saved={progress.discoveredNoteIds.includes(note.id)}
            >
              <button
                type="button"
                onClick={(event) => openNote(note.id, event.currentTarget)}
                aria-label={`Open field note: ${note.title}`}
              >
                <span className={styles.noteThumb}>
                  <img
                    src={noteArtwork[note.id].thumbnail}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className={styles.noteName}>
                  <small>
                    {pad(noteIndex + 1)} / {note.category}
                  </small>
                  <strong>{note.title}</strong>
                </span>
                <span className={styles.noteState}>
                  {progress.discoveredNoteIds.includes(note.id)
                    ? "Saved"
                    : "Explore"}{" "}
                  ↗
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.scale} aria-labelledby="scale-title">
        <div className={styles.sectionIntro}>
          <p className={styles.kicker}>03 / Compare scale</p>
          <h2 id="scale-title">
            Measure the <em>difference.</em>
          </h2>
          <p>
            Every quantitative comparison uses one metric scale and a 1.75 m
            reference human. Representative profiles remain distinct from the
            pictured animal.
          </p>
        </div>
        <div className={styles.scaleContent}>
          <SpeciesScale entry={entry} />
        </div>
      </section>

      <section className={styles.habitat} aria-labelledby="habitat-title">
        <div className={styles.habitatImage}>
          {entry.id === "triceratops" ? (
            <RiverLandscape
              label={`Artistic reconstruction: ${art.environmentLabel}`}
            />
          ) : (
            <img
              src={art.environmentImage}
              alt={`Artistic reconstruction: ${art.environmentLabel}`}
              loading="lazy"
              decoding="async"
            />
          )}
        </div>
        <div className={styles.habitatCopy}>
          <p className={styles.kicker}>04 / Ancient habitat</p>
          <h2 id="habitat-title">
            A world <em>around it.</em>
          </h2>
          <p className={styles.habitatLabel}>{art.environmentLabel}</p>
          {habitatNote && <p>{habitatNote.summary ?? habitatNote.text}</p>}
          <p className={styles.reconstruction}>
            <strong>Reconstruction note</strong>
            {entry.reconstructionNotes}
          </p>
          <a href={`${import.meta.env.BASE_URL}#${chapter.slug}`}>
            Enter Chapter {pad(chapter.id)} · {chapter.title} ↗
          </a>
        </div>
      </section>

      {entry.supportingImages.length > 0 && (
        <section className={styles.gallery} aria-labelledby="gallery-title">
          <div className={styles.sectionIntro}>
            <p className={styles.kicker}>05 / Visual collection</p>
            <h2 id="gallery-title">
              Other <em>perspectives.</em>
            </h2>
            <p>
              Further views from the existing PRIMAL artwork. Colour, pose and
              setting are artistic reconstructions.
            </p>
          </div>
          <div className={styles.galleryGrid}>
            {entry.supportingImages.map((image, galleryIndex) => (
              <figure key={image}>
                <img
                  src={image}
                  alt={`${entry.displayName}: ${art.galleryCaptions[galleryIndex] ?? "additional artwork"}`}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>
                  {pad(galleryIndex + 1)} /{" "}
                  {art.galleryCaptions[galleryIndex] ?? "Additional artwork"}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className={styles.sources} aria-labelledby="sources-title">
        <div className={styles.sectionIntro}>
          <p className={styles.kicker}>06 / Evidence</p>
          <h2 id="sources-title">
            Follow the <em>sources.</em>
          </h2>
          <p>
            These references support the related Field Notes. The artwork
            remains an interpretation where the fossils leave questions open.
          </p>
        </div>
        <ol>
          {entry.scientificSources.map((source, sourceIndex) => (
            <li key={source.url}>
              <span>{pad(sourceIndex + 1)}</span>
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.label} <b aria-hidden="true">↗</b>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.continue} aria-labelledby="continue-title">
        <p className={styles.kicker}>07 / Continue exploring</p>
        <h2 id="continue-title">
          The record <em>continues.</em>
        </h2>
        <div className={styles.continueLinks}>
          <Link to={archiveHref}>← All exhibits</Link>
          <a href={`${import.meta.env.BASE_URL}#${chapter.slug}`}>
            Explore Chapter {pad(chapter.id)} ↗
          </a>
        </div>
        <div className={styles.neighbours}>
          <Link to={`/archive/${previous.slug}${location.search}`}>
            <span>Previous exhibit</span>
            <strong>{previous.displayName}</strong>
          </Link>
          <Link to={`/archive/${next.slug}${location.search}`}>
            <span>Next exhibit</span>
            <strong>{next.displayName}</strong>
          </Link>
        </div>
      </section>
      {selected && (
        <NoteDialog
          note={selected}
          notes={notes}
          closing={closing}
          motionDisabled={motionDisabled}
          onChoose={(id) => openNote(id)}
          onClose={closeNote}
          onClosed={onClosed}
        />
      )}
    </article>
  );
}
