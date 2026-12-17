import { sceneArt } from "./mobileArt";
import { SceneryCanvas } from "./SceneryCanvas";
import { riverPlanes } from "./river/riverConfig";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNearViewport } from "../hooks/useNearViewport";
import { chapterCount } from "../config/scenes";
import { useScrollPause } from "../animations/ScrollRuntime";
import { useDiscoveryProgress } from "./dawn/exploration/progress";
import { riverNotes, type NoteId } from "./dawn/exploration/content";
import { ExplorationActions } from "./dawn/exploration/ExplorationActions";
import {
  ExplorationPanels,
  type ActivePanel,
} from "./dawn/exploration/ExplorationPanels";
import { RiverHotspots } from "./river/RiverHotspots";
import { RiverScaleComparison } from "./river/RiverScaleComparison";
import { usePreferences } from "../features/preferences";
import {
  RIVER_ASSET_ROOT,
  riverLayers,
  type RiverArtLayerId,
  type RiverMotionLayerId,
} from "./river/riverConfig";
import {
  sampleRiver,
  sampleRiverLayer,
  type RiverPhase,
} from "./river/riverMotion";
import styles from "./river/River.module.scss";
import { CrocodilianEpisode } from "./river/CrocodilianEpisode";
import { SplitLevelEpisode } from "./river/SplitLevelEpisode";
import {
  createRiverWaterRuntime,
  type RiverWaterRuntime,
} from "./river/riverWaterRuntime";
import {
  chapterScrollProgress,
  chapterTimeline,
  sampleRiverChapter,
  type ChapterCopy,
} from "./river/riverChapterTimeline";

const asset = (name: string) =>
  sceneArt(`${RIVER_ASSET_ROOT}/s04-${name}.webp`);
const approved = (id: string) => sceneArt(`${RIVER_ASSET_ROOT}/s04-${id}.png`);
const mask = (name: string) => sceneArt(`${RIVER_ASSET_ROOT}/s04-${name}.png`);
const copy: Record<ChapterCopy, { title: string; description: string }> = {
  river: {
    title: "River of Armor",
    description:
      "Where ancient giants gathered, the river concealed another world beneath its surface.",
  },
  giants: {
    title: "Giants at the Water",
    description:
      "Even the most formidable giants depended on the quiet waters of the ancient world.",
  },
  silent: {
    title: "The Silent Waters",
    description:
      "The river grows quiet. Beneath its surface, another ancient predator waits.",
  },
  predator: {
    title: "The Ancient Predator",
    description: "Only fragments of its immense form emerge above the water.",
  },
  jaws: {
    title: "Jaws of the Ancient World",
    description:
      "A closer encounter reveals the formidable anatomy of an ancient crocodilian.",
  },
  between: {
    title: "Between Two Worlds",
    description: "Sunlight reaches the stony riverbed beneath the forest.",
  },
  beneath: {
    title: "Beneath the Surface",
    description: "A freshwater world continues below the moving waterline.",
  },
};

function RiverArtLayer({
  id,
  children,
}: {
  id: Extract<RiverArtLayerId, "base" | "far" | "near">;
  children: ReactNode;
}) {
  return (
    <div className={`${styles.layer} ${styles[id]}`} data-river-layer={id}>
      <div className={styles.layout}>{children}</div>
    </div>
  );
}

function DepthLayer({
  id,
  children,
}: {
  id: Exclude<RiverMotionLayerId, "world">;
  children: ReactNode;
}) {
  return (
    <div
      className={`${styles.layer} ${styles[id]}`}
      data-river-layer={id}
      data-river-motion={id}
    >
      <div className={styles.layout}>
        <div className={styles.scroll}>
          <div className={styles.pointer}>
            <div className={styles.idle}>{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MountainPlane({
  id,
}: {
  id: Extract<
    RiverMotionLayerId,
    "mountainFar" | "mountainMid" | "mountainNear"
  >;
}) {
  const image = {
    mountainFar: "mountain-far",
    mountainMid: "mountain-mid",
    mountainNear: "mountain-near",
  }[id];
  return (
    <div className={`${styles.layer} ${styles[id]}`} data-river-layer={id}>
      <div className={styles.layout}>
        <div className={styles.scroll} data-river-motion={id}>
          <div className={styles.pointer}>
            <div className={styles.idle}>
              <div className={styles.registeredFrame} aria-hidden="true">
                <img src={mask(image)} alt="" draggable="false" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RegisteredImage({
  name,
  registration,
}: {
  name: string;
  registration?: string;
}) {
  return (
    <div className={styles.registeredFrame} data-river-frame>
      <img src={asset(name)} alt="" draggable="false" loading="lazy" />
      {registration && (
        <img
          className={styles.registration}
          src={mask(registration)}
          alt=""
          draggable="false"
          data-river-mask={registration}
        />
      )}
    </div>
  );
}

export function Scene04RiverOfArmor() {
  const { ref, near } = useNearViewport<HTMLElement>();
  const { motionEnabled, quality } = usePreferences();
  const setScrollPaused = useScrollPause();
  const {
    progress: discovery,
    discover,
    exploreChapter,
  } = useDiscoveryProgress();
  const [panel, setPanel] = useState<ActivePanel>(null);
  const [closing, setClosing] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [selectedId, setSelectedId] = useState<NoteId>("s04-horns");
  const [compareInitial, setCompareInitial] = useState<
    "triceratops" | "crocodilian"
  >("triceratops");
  const [museumAvailable, setMuseumAvailable] = useState(false);
  const museumAvailableRef = useRef(museumAvailable);
  const focusRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef(0);
  const [phase, setPhase] = useState<RiverPhase>(1);
  const [activeCopy, setActiveCopy] = useState<ChapterCopy>("river");
  const activeCopyRef = useRef(activeCopy);
  const [splitMounted, setSplitMounted] = useState(false);
  const splitMountedRef = useRef(false);
  const [riverVisualActive, setRiverVisualActive] = useState(true);
  const riverVisualActiveRef = useRef(true);
  const [crocodilianVisualActive, setCrocodilianVisualActive] = useState(false);
  const crocodilianVisualActiveRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [inView, setInView] = useState(false);
  const pointer = useRef({ targetX: 0, targetY: 0, x: 0, y: 0 });
  const natureTime = useRef(0);
  const water = useRef<RiverWaterRuntime | null>(null);

  const discoveredCount = riverNotes.filter((note) =>
    discovery.discoveredNoteIds.includes(note.id),
  ).length;
  const museumVisible = near && ready && museumAvailable && panel === null;
  const activeNotes =
    activeCopy === "giants"
      ? riverNotes.slice(0, 4)
      : activeCopy === "predator" || activeCopy === "jaws"
        ? riverNotes.slice(4, 9)
        : activeCopy === "between"
          ? riverNotes.filter((note) =>
              ["s04-water-air", "s04-ecosystem"].includes(note.id),
            )
          : activeCopy === "beneath"
            ? riverNotes.filter((note) =>
                ["s04-ancient-fish", "s04-sunlight", "s04-riverbed"].includes(
                  note.id,
                ),
              )
            : riverNotes;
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
    setHovered(false);
    setClosing(false);
    setPanel(next);
  };
  const openNote = (id: NoteId, trigger?: HTMLElement) => {
    setSelectedId(id);
    discover(id);
    openPanel("note", trigger);
  };
  const openCompare = () => {
    const subject = activeCopy === "giants" ? "triceratops" : "crocodilian";
    setCompareInitial(subject);
    discover(
      subject === "triceratops"
        ? "s04-triceratops-scale"
        : "s04-crocodilian-scale",
    );
    openPanel("compare");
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
    if (!near || !ready || !riverVisualActive || !motionEnabled || reduced)
      return;
    const canvas = ref.current?.querySelector<HTMLCanvasElement>(
      "[data-river-main-water]",
    );
    const space = canvas?.parentElement;
    if (!canvas || !space) return;
    let cancelled = false;
    void createRiverWaterRuntime(canvas, space).then((runtime) => {
      if (cancelled) runtime?.dispose();
      else water.current = runtime;
    });
    return () => {
      cancelled = true;
      water.current?.dispose();
      water.current = null;
    };
  }, [ref, near, ready, riverVisualActive, motionEnabled, reduced]);

  useEffect(() => {
    if (near && activeCopy !== "river") exploreChapter(4);
  }, [near, activeCopy, exploreChapter]);
  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const freeze = panel !== null || hovered;
    section.toggleAttribute("data-river-freeze-camera", freeze);
    section
      .querySelector<HTMLElement>('[data-scene="04-crocodilian"]')
      ?.toggleAttribute("data-croc-freeze-camera", freeze);
  }, [ref, panel, hovered, crocodilianVisualActive]);

  useEffect(() => {
    if (!near || ready) return;
    let cancelled = false;
    void Promise.all(
      [
        asset("river-base"),
        mask("river-cloudless-plate"),
        mask("sky-clouds"),
        mask("mountain-far"),
        mask("mountain-mid"),
        mask("mountain-near"),
        mask("foreground-river-rocks"),
        asset("triceratops-far-wet"),
        asset("triceratops-near-wet"),
        mask("triceratops-far-reflection-mask"),
        mask("triceratops-near-reflection-mask"),
        approved("a01"),
        approved("a02"),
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

  useEffect(() => {
    const hash = window.location.hash;
    if (hash !== "#river-of-armor" && hash !== "#river-crocodilian") return;
    const jump = () => {
      const section = ref.current;
      if (!section) return;
      if (hash === "#river-crocodilian") {
        window.scrollTo({
          top:
            section.offsetTop +
            (section.offsetHeight - innerHeight) *
              chapterTimeline.crocodilianStart *
              chapterTimeline.legacyEnd,
          behavior: "instant",
        });
      } else section.scrollIntoView({ behavior: "instant" });
    };
    let userNavigated = false;
    const onUserNavigation = () => {
      userNavigated = true;
    };
    window.addEventListener("wheel", onUserNavigation, { passive: true });
    window.addEventListener("touchstart", onUserNavigation, { passive: true });
    window.addEventListener("keydown", onUserNavigation);
    window.addEventListener("pointerdown", onUserNavigation);
    const frame = requestAnimationFrame(jump);
    const settle = setTimeout(() => {
      if (!userNavigated) jump();
    }, 400);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      window.removeEventListener("wheel", onUserNavigation);
      window.removeEventListener("touchstart", onUserNavigation);
      window.removeEventListener("keydown", onUserNavigation);
      window.removeEventListener("pointerdown", onUserNavigation);
    };
  }, [ref]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 },
    );
    observer.observe(node);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => setReduced(media.matches);
    const onVisibility = () => setVisible(!document.hidden);
    media.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ref]);

  useEffect(() => {
    const section = ref.current;
    if (!section || !near) return;
    const viewport = section.querySelector<HTMLElement>(
      "[data-river-viewport]",
    )!;
    const layers = riverLayers.flatMap((layer) => {
      const node = section.querySelector<HTMLElement>(
        `[data-river-motion="${layer.id}"]`,
      );
      return node ? [{ ...layer, node }] : [];
    });
    const running = ready && inView && visible && motionEnabled && !reduced;
    let frame = 0;
    let last = 0;
    let lastPhase: RiverPhase = 1;
    const render = (now = 0) => {
      // Read layout before writing any CSS variables to avoid a forced layout
      // on every animation frame.
      const viewportWidth = viewport.clientWidth;
      const elapsed = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (running) natureTime.current += elapsed;
      const time = natureTime.current;
      const chapter = sampleRiverChapter(chapterScrollProgress(section));
      // Keep a short buffer beyond each wipe for reverse scrolling.
      const riverVisible = chapter.progress < 0.45;
      const splitNear = chapter.progress > 0.48;
      if (splitNear !== splitMountedRef.current) {
        splitMountedRef.current = splitNear;
        setSplitMounted(splitNear);
      }
      if (riverVisible !== riverVisualActiveRef.current) {
        riverVisualActiveRef.current = riverVisible;
        setRiverVisualActive(riverVisible);
      }
      const crocodilianVisible =
        chapter.progress > 0.14 && chapter.progress < 0.79;
      if (crocodilianVisible !== crocodilianVisualActiveRef.current) {
        crocodilianVisualActiveRef.current = crocodilianVisible;
        setCrocodilianVisualActive(crocodilianVisible);
      }
      const progress = chapter.progress;
      const sample = sampleRiver(chapter.riverProgress);
      const available =
        (progress >= 0.18 && progress < 0.31) ||
        (progress >= 0.49 && progress < 0.605) ||
        (progress >= 0.615 && progress < 0.66) ||
        (progress >= 0.715 && progress < 0.815) ||
        (progress >= 0.93 && progress < 0.99);
      if (available !== museumAvailableRef.current) {
        museumAvailableRef.current = available;
        setMuseumAvailable(available);
      }
      if (chapter.copy !== activeCopyRef.current) {
        activeCopyRef.current = chapter.copy;
        setActiveCopy(chapter.copy);
      }
      viewport.style.setProperty(
        "--chapter-handoff",
        chapter.handoff.toFixed(4),
      );
      viewport.style.setProperty(
        "--chapter-wipe-x",
        `${(120 - chapter.handoff * 140).toFixed(2)}%`,
      );
      viewport.style.setProperty(
        "--river-handoff-pan",
        `${(-chapter.handoff * viewportWidth * 0.04).toFixed(2)}px`,
      );
      viewport.style.setProperty(
        "--croc-handoff-pan",
        `${((1 - chapter.handoff) * viewportWidth * 0.04).toFixed(2)}px`,
      );
      viewport.style.setProperty(
        "--chapter-copy-opacity",
        chapter.copyOpacity.toFixed(4),
      );
      if (sample.phase !== lastPhase) {
        lastPhase = sample.phase;
        setPhase(sample.phase);
      }
      const compact =
        viewportWidth <= 700 || matchMedia("(pointer: coarse)").matches;
      section.style.setProperty(
        "--river-far-opacity",
        sample.farReveal.toFixed(3),
      );
      section.style.setProperty(
        "--river-near-opacity",
        sample.nearReveal.toFixed(3),
      );
      section.dataset.progress = (progress * 100).toFixed(1);
      section.dataset.riverLocalProgress = (
        chapter.riverProgress * 100
      ).toFixed(1);
      section.dataset.crocodilianLocalProgress = (
        chapter.crocodilianProgress * 100
      ).toFixed(1);
      section.dataset.chapterHandoff = chapter.handoff.toFixed(3);
      section.dataset.legacyProgress = (chapter.legacyProgress * 100).toFixed(
        1,
      );
      section.dataset.splitProgress = (chapter.splitProgress * 100).toFixed(1);
      section.dataset.chapterSplitHandoff = chapter.splitHandoff.toFixed(3);
      section.dataset.riverPhase = String(sample.phase);
      const freezeCamera = section.hasAttribute("data-river-freeze-camera");
      if (running && !freezeCamera) {
        const ease = Math.min(1, elapsed * 5);
        pointer.current.x +=
          (pointer.current.targetX - pointer.current.x) * ease;
        pointer.current.y +=
          (pointer.current.targetY - pointer.current.y) * ease;
      } else if (!running) {
        pointer.current.x = pointer.current.y = 0;
      }
      const wind = running
        ? Math.sin(time * 0.25) * 0.65 + Math.sin(time * 0.11 + 1.1) * 0.35
        : 0;
      const windStrength = quality === "light" ? 0.55 : 1;
      viewport.style.setProperty(
        "--river-wind-left",
        `${((wind * 0.43 + Math.sin(time * 0.47 + 0.2) * 0.13) * windStrength * Number(running)).toFixed(3)}deg`,
      );
      viewport.style.setProperty(
        "--river-wind-right",
        `${((wind * 0.36 + Math.sin(time * 0.39 + 2.2) * 0.12) * windStrength * Number(running)).toFixed(3)}deg`,
      );
      viewport.style.setProperty(
        "--river-haze-x",
        `${(running ? wind * 8 + Math.sin(time * 0.17 + 1.5) * 4 : 0).toFixed(2)}px`,
      );
      viewport.style.setProperty(
        "--river-haze-y",
        `${(running ? Math.sin(time * 0.13) * 2.5 : 0).toFixed(2)}px`,
      );
      viewport.style.setProperty(
        "--river-haze-right-x",
        `${(running ? -wind * 5.6 - Math.sin(time * 0.17 + 1.5) * 2.8 : 0).toFixed(2)}px`,
      );
      viewport.style.setProperty(
        "--river-haze-right-y",
        `${(running ? Math.sin(time * 0.13) * 1.6 : 0).toFixed(2)}px`,
      );
      viewport.style.setProperty(
        "--river-ray-opacity",
        (running ? 0.35 + 0.06 * Math.sin(time * 0.29 + 0.8) : 0.35).toFixed(3),
      );
      viewport.style.setProperty(
        "--river-cloud-drift-x",
        `${(running ? Math.sin(time * 0.09) * 8 : 0).toFixed(2)}px`,
      );
      if (running && chapter.handoff < 0.999) {
        water.current?.draw({
          time,
          wind,
          farReveal: sample.farReveal,
          nearReveal: sample.nearReveal,
          quality,
        });
      }
      const idleX =
        running && !freezeCamera
          ? Math.sin(time * 0.31) * (compact ? 1.5 : 2.8)
          : 0;
      const idleY =
        running && !freezeCamera
          ? Math.sin(time * 0.23 + 1.2) * (compact ? 0.9 : 1.7)
          : 0;
      for (const layer of layers) {
        const value = sampleRiverLayer(layer.id, chapter.riverProgress, {
          pointerX: pointer.current.x,
          pointerY: pointer.current.y,
          idleX,
          idleY,
          motion: running,
          quality,
          compact,
        });
        layer.node.style.setProperty(
          "--river-scroll-x",
          `${value.scrollX.toFixed(2)}px`,
        );
        layer.node.style.setProperty(
          "--river-scroll-y",
          `${value.scrollY.toFixed(2)}px`,
        );
        layer.node.style.setProperty(
          "--river-pointer-x",
          `${value.pointerX.toFixed(2)}px`,
        );
        layer.node.style.setProperty(
          "--river-pointer-y",
          `${value.pointerY.toFixed(2)}px`,
        );
        layer.node.style.setProperty(
          "--river-idle-x",
          `${value.idleX.toFixed(2)}px`,
        );
        layer.node.style.setProperty(
          "--river-idle-y",
          `${value.idleY.toFixed(2)}px`,
        );
      }
      if (running) frame = requestAnimationFrame(render);
    };
    const onScroll = () => {
      if (!running) render();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = viewport.getBoundingClientRect();
      pointer.current.targetX =
        ((event.clientX - box.left) / box.width) * 2 - 1;
      pointer.current.targetY =
        ((event.clientY - box.top) / box.height) * 2 - 1;
    };
    const onPointerLeave = () => {
      pointer.current.targetX = pointer.current.targetY = 0;
    };
    render();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerleave", onPointerLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [
    ref,
    near,
    ready,
    riverVisualActive,
    inView,
    visible,
    motionEnabled,
    reduced,
    quality,
  ]);

  return (
    <section
      id="river-of-armor"
      ref={ref}
      className={styles.scene}
      data-scene="04"
      data-ready={ready}
      data-river-running={
        ready && near && inView && visible && motionEnabled && !reduced
      }
      data-river-phase={phase}
      data-chapter-copy={activeCopy}
      data-progress="0"
      aria-labelledby="river-title"
    >
      <div className={styles.viewport} data-river-viewport data-resident={near}>
        {near && ready && riverVisualActive && (
          <div className={styles.world} data-river-world>
            <div
              className={styles.riverGroup}
              data-river-motion="world"
              data-river-group
            >
              <div className={styles.scroll}>
                <div className={styles.pointer}>
                  <div className={styles.idle}>
                    <SceneryCanvas
                      planes={riverPlanes}
                      moving={inView && visible && motionEnabled && !reduced}
                    />
                    <RiverArtLayer id="base">
                      <div
                        className={styles.registeredFrame}
                        aria-hidden="true"
                      >
                        <img
                          src={mask("river-cloudless-plate")}
                          alt=""
                          draggable="false"
                        />
                        <img
                          className={styles.registration}
                          src={mask("river-surface-mask")}
                          alt=""
                          data-river-mask="river-surface-mask"
                        />
                      </div>
                    </RiverArtLayer>
                    <div
                      className={`${styles.registeredFrame} ${styles.skyClouds}`}
                      data-clouds
                      aria-hidden="true"
                    >
                      <img src={mask("sky-clouds")} alt="" draggable="false" />
                    </div>
                    <MountainPlane id="mountainFar" />
                    <MountainPlane id="mountainMid" />
                    <MountainPlane id="mountainNear" />
                    <div
                      className={`${styles.registeredFrame} ${styles.atmosphere}`}
                      aria-hidden="true"
                    >
                      <img
                        className={styles.mistPlate}
                        src={approved("a02")}
                        alt=""
                      />
                      <div className={styles.sunRay} />
                    </div>
                    <RiverArtLayer id="far">
                      <RegisteredImage
                        name="triceratops-far-wet"
                        registration="triceratops-far-reflection-mask"
                      />
                    </RiverArtLayer>
                    <RiverArtLayer id="near">
                      <RegisteredImage
                        name="triceratops-near-wet"
                        registration="triceratops-near-reflection-mask"
                      />
                    </RiverArtLayer>
                    <canvas
                      className={styles.waterCanvas}
                      data-river-main-water
                      aria-hidden="true"
                    />
                    <DepthLayer id="foregroundRocks">
                      <div
                        className={styles.registeredFrame}
                        aria-hidden="true"
                      >
                        <img
                          src={mask("foreground-river-rocks")}
                          alt=""
                          draggable="false"
                        />
                      </div>
                    </DepthLayer>
                  </div>
                </div>
              </div>
            </div>
            <DepthLayer id="canopy">
              <img
                className={styles.canopyArt}
                src={approved("a01")}
                alt=""
                draggable="false"
                loading="lazy"
              />
            </DepthLayer>
          </div>
        )}
        {near && crocodilianVisualActive && (
          <CrocodilianEpisode
            chapterRef={ref}
            chapterTimeRef={natureTime}
            near={near}
          />
        )}
        {near && splitMounted && (
          <SplitLevelEpisode
            chapterRef={ref}
            chapterTimeRef={natureTime}
            near={near}
            inspection={panel !== null || hovered}
          />
        )}
        <RiverHotspots
          chapterRef={ref}
          active={museumVisible}
          discovered={discovery.discoveredNoteIds}
          onSelect={openNote}
          onEngage={setHovered}
        />
        <ExplorationActions
          visible={museumVisible}
          discoveries={discoveredCount}
          total={riverNotes.length}
          heading="EXPLORE THE RIVER"
          hint="Select a highlighted point to learn more."
          compareHint="Compare a river giant with a human."
          variant="river"
          notes={activeNotes}
          onNoteSelect={(id, trigger) => openNote(id as NoteId, trigger)}
          onNote={() => openNote(activeNotes[0]?.id ?? riverNotes[0].id)}
          onCompare={openCompare}
          onJournal={() => openPanel("journal")}
        />
        <div className={styles.copy}>
          <p className={styles.overline}>THE CRETACEOUS / CHAPTER 04</p>
          <div className={styles.copyBeat} key={activeCopy}>
            <h2 id="river-title">{copy[activeCopy].title}</h2>
            <p>{copy[activeCopy].description}</p>
          </div>
        </div>
        <div className={styles.rail} aria-hidden="true">
          <span data-chapter-indicator>
            04 <b /> {String(chapterCount).padStart(2, "0")}
          </span>
          <span>RIVER OF ARMOR</span>
        </div>
      </div>
      {panel !== null && (
        <ExplorationPanels
          panel={panel}
          selectedId={selectedId}
          discovered={discovery.discoveredNoteIds}
          exploredChapters={discovery.exploredChapterIds.length}
          closing={closing}
          motionDisabled={!motionEnabled || reduced}
          onClose={() => setClosing(true)}
          onClosed={finishClose}
          onOpenNote={openNote}
          notes={riverNotes}
          chapter={4}
          chapterTitle="River of Armor"
          compareContent={
            <RiverScaleComparison
              initial={compareInitial}
              onChoose={discover}
            />
          }
        />
      )}
    </section>
  );
}
