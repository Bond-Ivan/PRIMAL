import { useCallback, useEffect, useRef, useState } from "react";
import {
  useScrollController,
  useScrollPause,
} from "../animations/ScrollRuntime";
import { usePreferences } from "../features/preferences";
import { chapterCount } from "../config/scenes";
import { useIdleCamera } from "../animations/useIdleCamera";
import { forestNotes, type NoteId } from "./dawn/exploration/content";
import {
  ExplorationPanels,
  type ActivePanel,
} from "./dawn/exploration/ExplorationPanels";
import { useDiscoveryProgress } from "./dawn/exploration/progress";
import { DiscoveryLens } from "./forest/DiscoveryLens";
import { ForestHotspots } from "./forest/ForestHotspots";
import { ForestScaleComparison } from "./forest/ForestScaleComparison";
import { ForestWater, type ForestWaterPhase } from "./forest/ForestWater";
import {
  forestAsset,
  forestOriginal,
  forestPhaseAt,
  forestPhases,
  forestBoundaries,
} from "./forest/config";
import styles from "./forest/Forest.module.scss";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
const waterPhases: readonly ForestWaterPhase[] = [
  "footprints",
  "clearing",
  "stream",
];
function ForestImage({ name, near }: { name: string; near: boolean }) {
  return (
    <picture>
      <source srcSet={near ? forestAsset(name) : undefined} type="image/webp" />
      <img
        src={near ? forestOriginal(name) : undefined}
        alt=""
        decoding="async"
        loading="eager"
      />
    </picture>
  );
}
function Figure({
  name,
  kind,
  near,
}: {
  name: string;
  kind: string;
  near: boolean;
}) {
  return (
    <div
      className={`${styles.figure} ${styles[kind]}`}
      data-forest-figure={kind}
    >
      <span className={styles.contactShadow} />
      {(kind === "dryosaurus" || kind === "ornitholestes") && (
        <>
          <span className={`${styles.footShadow} ${styles.rearFootShadow}`} />
          <span className={`${styles.footShadow} ${styles.frontFootShadow}`} />
        </>
      )}
      <picture data-forest-object={kind}>
        <source
          srcSet={near ? forestAsset(name) : undefined}
          type="image/webp"
        />
        <img
          src={near ? forestOriginal(name) : undefined}
          alt=""
          decoding="async"
          loading="eager"
        />
      </picture>
    </div>
  );
}

export function Scene02TheAncientForest() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const idleRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef(0);
  const [storedPhase, setPhase] = useState(1);
  const phase = Math.max(1, Math.min(forestPhases.length, storedPhase));
  const [readyPhase, setReadyPhase] = useState(-1);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const [panel, setPanel] = useState<ActivePanel>(null);
  const [closing, setClosing] = useState(false);
  const [selectedId, setSelectedId] = useState<NoteId>(
    "forest-dryosaurus-speed",
  );
  const [lens, setLens] = useState(false);
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const { motionEnabled, quality } = usePreferences();
  const { progress, discover, exploreChapter } = useDiscoveryProgress();
  const scrollTo = useScrollController();
  const setScrollPaused = useScrollPause();
  const animate = motionEnabled && quality === "full" && !reduced;
  const ambient = animate && near && visible && panel === null;
  useIdleCamera(idleRef, animate, ambient, "forest");
  const displayedPhase = readyPhase > 0 ? readyPhase : phase;
  const active = forestPhases[displayedPhase - 1];
  const waterPhase = waterPhases[displayedPhase - 1];
  const discoveries = forestNotes.filter((note) =>
    progress.discoveredNoteIds.includes(note.id),
  ).length;
  const toggleLens = useCallback(() => setLens((current) => !current), []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "100% 0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    const current = forestPhases[phase - 1];
    const next = forestPhases[phase];
    const currentNames = [
      current.panorama,
      ...current.foreground,
      ...(phase === 2 ? ["s02-dryosaurus-hero", "s02-ornitholestes"] : []),
      ...(phase === 3 ? ["s02-glyptops-turtle", "s02-jurassic-dragonfly"] : []),
    ];
    const load = (name: string) => {
      const image = new Image();
      image.src = forestAsset(name);
      return image.decode?.().catch(() => undefined) ?? Promise.resolve();
    };
    void Promise.all(currentNames.map(load)).then(() => {
      if (!cancelled) setReadyPhase(phase);
    });
    if (next) {
      const nextNames = [
        next.panorama,
        ...next.foreground,
        ...(phase + 1 === 2
          ? ["s02-dryosaurus-hero", "s02-ornitholestes"]
          : []),
        ...(phase + 1 === 3
          ? ["s02-glyptops-turtle", "s02-jurassic-dragonfly"]
          : []),
      ];
      nextNames.forEach((name) => {
        const image = new Image();
        image.src = forestAsset(name);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [phase, near]);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let frame = 0;
    const render = () => {
      frame = 0;
      const distance = Math.max(1, section.offsetHeight - window.innerHeight);
      const p = clamp(-section.getBoundingClientRect().top / distance);
      const index = forestPhaseAt(p);
      const current = forestPhases[index - 1];
      const local = clamp((p - current.from) / (current.to - current.from));
      const mobile = window.matchMedia("(max-width: 700px)").matches;
      const tablet = window.matchMedia("(max-width: 1024px)").matches;
      const zoom = animate
        ? 1 + (mobile ? 0.105 : tablet ? 0.14 : 0.19) * smooth(local)
        : 1;
      const x = animate
        ? (mobile ? -0.012 : -0.027) * smooth(local) * window.innerWidth
        : 0;
      const y = animate
        ? (index === 4 ? 0.045 : index === 1 || index === 3 ? -0.028 : -0.015) *
          smooth(local) *
          window.innerHeight
        : 0;
      section.style.setProperty("--camera-x", `${x}px`);
      section.style.setProperty("--camera-y", `${y}px`);
      section.style.setProperty("--camera-zoom", zoom.toFixed(4));
      section.style.setProperty(
        "--near-shift",
        `${animate ? (mobile ? 22 : 74) * smooth(local) : 0}px`,
      );
      const cutDistance = Math.min(
        ...forestBoundaries.map((boundary) => Math.abs(p - boundary)),
      );
      section.style.setProperty(
        "--curtain-opacity",
        animate ? smooth(1 - cutDistance / 0.032).toFixed(3) : "0",
      );
      section.dataset.progress = String(Math.round(p * 100));
      section.dataset.cameraZoom = zoom.toFixed(3);
      setPhase((old) => (old === index ? old : index));
      if (p > 0.96) exploreChapter(2);
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    request();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [animate, exploreChapter]);
  useEffect(() => {
    const viewport = viewportRef.current,
      section = sectionRef.current;
    if (
      !viewport ||
      !section ||
      !ambient ||
      window.matchMedia("(pointer: coarse)").matches
    )
      return;
    let frame = 0;
    const target = { x: 0, y: 0 },
      current = { x: 0, y: 0 };
    const move = (event: PointerEvent) => {
      const rect = viewport.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      target.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    };
    const leave = () => {
      target.x = 0;
      target.y = 0;
    };
    const draw = () => {
      current.x += (target.x - current.x) * 0.09;
      current.y += (target.y - current.y) * 0.09;
      section.style.setProperty("--pointer-x", `${current.x * 18}px`);
      section.style.setProperty("--pointer-y", `${current.y * 12}px`);
      section.style.setProperty("--pointer-near-x", `${current.x * 68}px`);
      section.style.setProperty("--pointer-near-y", `${current.y * 43}px`);
      frame = requestAnimationFrame(draw);
    };
    viewport.addEventListener("pointermove", move);
    viewport.addEventListener("pointerleave", leave);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("pointermove", move);
      viewport.removeEventListener("pointerleave", leave);
    };
  }, [ambient]);
  useEffect(() => {
    if (animate) return;
    const section = sectionRef.current;
    if (!section) return;
    for (const name of [
      "--pointer-x",
      "--pointer-y",
      "--pointer-near-x",
      "--pointer-near-y",
    ])
      section.style.removeProperty(name);
  }, [animate]);
  const openPanel = (next: Exclude<ActivePanel, null>) => {
    if (panel === null) {
      scrollRef.current = window.scrollY;
      focusRef.current = document.activeElement as HTMLElement | null;
      setScrollPaused(true);
    }
    setLens(false);
    setClosing(false);
    setPanel(next);
  };
  const openNote = (id: NoteId, trigger?: HTMLElement) => {
    if (panel === null) {
      scrollRef.current = window.scrollY;
      focusRef.current =
        trigger || (document.activeElement as HTMLElement | null);
      setScrollPaused(true);
    }
    setLens(false);
    setClosing(false);
    setSelectedId(id);
    discover(id);
    setPanel("note");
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
  const goTo = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    if (index > 3) {
      scrollTo(section.offsetTop + section.offsetHeight);
      return;
    }
    scrollTo(
      section.offsetTop +
        (section.offsetHeight - window.innerHeight) *
          (forestPhases[index - 1].from + 0.034),
    );
  };
  return (
    <section
      id="the-ancient-forest"
      ref={sectionRef}
      className={`${styles.scene} ${ambient ? styles.playing : ""}`}
      data-scene="02"
      data-phase-index={displayedPhase}
      data-phase={active.title}
      data-progress="0"
      data-motion={animate ? "enabled" : "off"}
      aria-label="The Ancient Forest"
    >
      <div ref={viewportRef} className={styles.viewport}>
        <div className={styles.worldCamera}>
          <div
            className={styles.worldIdle}
            ref={idleRef}
            data-idle-camera="forest"
          >
            <div className={styles.worldPointer}>
              <picture
                className={styles.panorama}
                data-forest-panorama
                data-forest-object="panorama"
              >
                <source
                  srcSet={near ? forestAsset(active.panorama) : undefined}
                  type="image/webp"
                />
                <img
                  src={near ? forestOriginal(active.panorama) : undefined}
                  alt=""
                  loading="eager"
                  decoding="async"
                />
              </picture>
              {waterPhase && (
                <ForestWater phase={waterPhase} active={ambient} />
              )}
              {displayedPhase === 2 && (
                <>
                  <Figure
                    name="s02-ornitholestes"
                    kind="ornitholestes"
                    near={near}
                  />
                  <Figure
                    name="s02-dryosaurus-hero"
                    kind="dryosaurus"
                    near={near}
                  />
                </>
              )}
              {displayedPhase === 3 && (
                <>
                  <div className={styles.streamGlints} aria-hidden="true" />
                  <div className={styles.streamMist} aria-hidden="true" />
                  <Figure
                    name="s02-glyptops-turtle"
                    kind="glyptops"
                    near={near}
                  />
                  <div className={styles.dragonfly}>
                    <ForestImage name="s02-jurassic-dragonfly" near={near} />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        <div className={styles.foreground}>
          {active.foreground.map((name, index) => (
            <div
              key={name}
              className={`${styles.foregroundLayer} ${styles[name.replace("s02-", "").replaceAll("-", "")]}`}
              data-forest-foreground
              data-depth={index}
            >
              <ForestImage name={name} near={near} />
            </div>
          ))}
        </div>
        <div className={styles.motes} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className={styles.sunshaft} aria-hidden="true" />
        <div className={styles.lightPool} aria-hidden="true" />
        <div className={styles.forestHaze} aria-hidden="true" />
        <div
          className={styles.transitionCurtain}
          data-phase-ready={readyPhase > 0}
          aria-hidden="true"
        />
        <ForestHotspots
          viewportRef={viewportRef}
          phase={displayedPhase}
          active={near && visible && panel === null}
          discovered={progress.discoveredNoteIds}
          onSelect={openNote}
        />
        <DiscoveryLens
          viewportRef={viewportRef}
          active={near && visible && panel === null}
          enabled={lens}
          onToggle={toggleLens}
        />
        <div className={styles.copy} key={displayedPhase}>
          <p className={styles.overline}>THE JURASSIC / CHAPTER 02</p>
          <h2>{active.title}</h2>
          <p>{active.description}</p>
          {displayedPhase === 1 && (
            <p className={styles.detail}>
              Footprints can reveal clues about movement, foot shape and
              behaviour. Identifying the exact animal that made a fossil track
              is often difficult.
            </p>
          )}
          {displayedPhase === 3 && (
            <p className={styles.detail}>
              A local streamside habitat, shown as an artistic reconstruction.
            </p>
          )}
        </div>
        {displayedPhase > 0 && displayedPhase < 4 && (
          <div className={styles.actions}>
            {displayedPhase >= 2 && (
              <button
                type="button"
                onClick={() =>
                  openNote(
                    displayedPhase === 3
                      ? "forest-glyptops"
                      : "forest-dryosaurus-speed",
                  )
                }
              >
                FIELD NOTES <small>{discoveries} / 5 discoveries</small>
              </button>
            )}
            {(displayedPhase === 1 || displayedPhase === 3) && (
              <button type="button" aria-pressed={lens} onClick={toggleLens}>
                {lens ? "CLOSE LENS" : "DISCOVERY LENS"}{" "}
                <small>
                  {lens
                    ? "Move or tap to inspect · Escape to close"
                    : "Inspect the hidden details"}
                </small>
              </button>
            )}
            {displayedPhase >= 2 && (
              <button type="button" onClick={() => openPanel("compare")}>
                COMPARE SCALE
              </button>
            )}
            {displayedPhase >= 2 && (
              <button type="button" onClick={() => openPanel("journal")}>
                EXPEDITION JOURNAL
              </button>
            )}
          </div>
        )}
        <div className={styles.rail}>
          <span data-chapter-indicator>
            02 <b /> {String(chapterCount).padStart(2, "0")}
          </span>
          <span>{active.title.toUpperCase()}</span>
          <button type="button" onClick={() => goTo(displayedPhase + 1)}>
            SCROLL TO EXPLORE <span aria-hidden="true">↓</span>
          </button>
        </div>
      </div>
      {(displayedPhase === 1 || displayedPhase === 3) && (
        <div className={styles.dew} aria-hidden="true">
          <i />
          <i />
        </div>
      )}
      {panel !== null && (
        <ExplorationPanels
          panel={panel}
          selectedId={selectedId}
          discovered={progress.discoveredNoteIds}
          exploredChapters={progress.exploredChapterIds.length}
          closing={closing}
          motionDisabled={!animate}
          onClose={() => setClosing(true)}
          onClosed={finishClose}
          onOpenNote={openNote}
          notes={forestNotes}
          chapter={2}
          chapterTitle="The Ancient Forest"
          compareContent={<ForestScaleComparison />}
        />
      )}
    </section>
  );
}
