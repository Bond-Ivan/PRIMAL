import { useEffect, useRef, useState } from "react";
import { useScrollPause } from "../animations/ScrollRuntime";
import { usePreferences } from "../features/preferences";
import { chapterCount } from "../config/scenes";
import { skyNotes, type NoteId } from "./dawn/exploration/content";
import { ExplorationActions } from "./dawn/exploration/ExplorationActions";
import {
  ExplorationPanels,
  type ActivePanel,
} from "./dawn/exploration/ExplorationPanels";
import { useDiscoveryProgress } from "./dawn/exploration/progress";
import { SkyScaleComparison } from "./sky/SkyScaleComparison";
import { SkyHotspots } from "./sky/SkyHotspots";
import { useNearViewport } from "../hooks/useNearViewport";
import { SkyEnvironment } from "./sky/SkyEnvironment";
import { useSkyAnimation } from "./sky/useSkyAnimation";
import { skyLayers } from "./sky/skyConfig";
import styles from "./sky/SkyEnvironment.module.scss";

const chapterCopy = [
  {
    title: "Masters of the Sky",
    description:
      "Beyond the ancient forests, another kingdom stretched across the skies.",
  },
  {
    title: "The Coming Storm",
    description:
      "Clouds gather above the cliffs. Beyond them, ancient wings cross the sky.",
  },
  {
    title: "Masters of the Air",
    description:
      "Watch the ancient flyers glide through a world of wind, stone and cloud.",
  },
  {
    title: "The Close Encounter",
    description: "For a moment, the distance disappears.",
  },
  { title: "Wings Across the Sky", description: "" },
] as const;

export function Scene03MastersOfTheSky() {
  const { ref, near } = useNearViewport<HTMLElement>();
  const [ready, setReady] = useState(false);
  const [panel, setPanel] = useState<ActivePanel>(null);
  const [closing, setClosing] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [selectedId, setSelectedId] = useState<NoteId>("s03-cranial-crest");
  const focusRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef(0);
  const setScrollPaused = useScrollPause();
  const { motionEnabled } = usePreferences();
  const { progress, discover, exploreChapter } = useDiscoveryProgress();
  const { running, phase, inspectionAvailable, inspectionInteractive } =
    useSkyAnimation(ref, ready, near, panel !== null || hovered);
  const discoveries = skyNotes.filter((note) =>
    progress.discoveredNoteIds.includes(note.id),
  ).length;
  const available = near && ready && inspectionAvailable && panel === null;
  const openPanel = (
    next: Exclude<ActivePanel, null>,
    trigger?: HTMLElement,
  ) => {
    if (panel === null) {
      scrollRef.current = window.scrollY;
      focusRef.current =
        trigger || (document.activeElement as HTMLElement | null);
      setScrollPaused(true);
    }
    if (next === "compare") discover("s03-wingspan");
    setHovered(false);
    setClosing(false);
    setPanel(next);
  };
  const openNote = (id: NoteId, trigger?: HTMLElement) => {
    setSelectedId(id);
    discover(id);
    openPanel("note", trigger);
  };
  const finishClose = () => {
    setPanel(null);
    setClosing(false);
    requestAnimationFrame(() => {
      setScrollPaused(false, scrollRef.current);
      requestAnimationFrame(() =>
        focusRef.current?.focus({ preventScroll: true }),
      );
    });
  };
  useEffect(() => () => setScrollPaused(false), [setScrollPaused]);
  useEffect(() => {
    if (phase >= 3 && near) exploreChapter(3);
  }, [phase, near, exploreChapter]);

  useEffect(() => {
    if (window.location.hash !== "#masters-of-the-sky") return;
    const jump = () => ref.current?.scrollIntoView({ behavior: "instant" });
    const frame = window.requestAnimationFrame(jump);
    const settle = window.setTimeout(jump, 400);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(settle);
    };
  }, [ref]);

  useEffect(() => {
    if (!near || ready) return;
    let cancelled = false;
    void Promise.all(
      [
        ...skyLayers.map((layer) => layer.src),
        "/assets-optimized/scene-03/s03-pterosaur-wing-close.png",
      ].map((src) => {
        const image = new Image();
        image.src = src;
        return image.decode().catch(() => undefined);
      }),
    ).then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [near, ready]);

  return (
    <section
      id="masters-of-the-sky"
      ref={ref}
      className={styles.scene}
      data-scene="03"
      data-ready={ready}
      data-sky-running={running}
      data-sky-panel-open={panel !== null}
      data-progress="0"
      aria-labelledby="sky-title"
    >
      <div className={styles.viewport} data-sky-viewport>
        <SkyEnvironment ready={ready} />
        <div className={styles.copy} data-sky-copy-phase={phase}>
          <p className={styles.overline}>THE CRETACEOUS / CHAPTER 03</p>
          <div className={styles.copyBeat} key={phase}>
            <h2 id="sky-title">{chapterCopy[phase - 1].title}</h2>
            {chapterCopy[phase - 1].description && (
              <p className={styles.description}>
                {chapterCopy[phase - 1].description}
              </p>
            )}
          </div>
        </div>
        <SkyHotspots
          active={available}
          discovered={progress.discoveredNoteIds}
          onSelect={openNote}
          onEngage={setHovered}
        />
        <ExplorationActions
          visible={available && inspectionInteractive}
          discoveries={discoveries}
          total={5}
          heading="EXPLORE THE SKY"
          hint="Select a highlighted point to learn more."
          compareHint="Compare its wingspan with a human."
          variant="sky"
          notes={skyNotes}
          onNoteSelect={(id, trigger) => openNote(id as NoteId, trigger)}
          onNote={() => openNote(skyNotes[0].id)}
          onCompare={() => openPanel("compare")}
          onJournal={() => openPanel("journal")}
        />
        <div className={styles.rail} aria-hidden="true">
          <span data-chapter-indicator>
            03 <b /> {String(chapterCount).padStart(2, "0")}
          </span>
          <span>MASTERS OF THE SKY</span>
        </div>
      </div>
      {panel !== null && (
        <ExplorationPanels
          panel={panel}
          selectedId={selectedId}
          discovered={progress.discoveredNoteIds}
          exploredChapters={progress.exploredChapterIds.length}
          closing={closing}
          motionDisabled={!motionEnabled}
          onClose={() => setClosing(true)}
          onClosed={finishClose}
          onOpenNote={openNote}
          notes={skyNotes}
          chapter={3}
          chapterTitle="Masters of the Sky"
          compareContent={<SkyScaleComparison />}
        />
      )}
    </section>
  );
}
