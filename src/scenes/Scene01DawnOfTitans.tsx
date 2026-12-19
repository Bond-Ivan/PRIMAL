import { ExpeditionLoader } from "../components/ExpeditionLoader";
import { useDawnReady } from "./dawn/useDawnReady";
import { useLocation } from "react-router-dom";
import { sceneArt } from "./mobileArt";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { chapterCount, getScene, scenes } from "../config/scenes";
import { useNearViewport } from "../hooks/useNearViewport";
import { useIdleCamera } from "../animations/useIdleCamera";
import { usePreferences } from "../features/preferences";
import {
  useScrollController,
  useScrollPause,
} from "../animations/ScrollRuntime";
import type { SceneLayerConfig } from "../types/scene";
import { LivingWaterV2 } from "./dawn/LivingWaterV2";
import { dawnDepth, type DawnDepthName } from "./dawn/depthConfig";
import { createDawnTimeline, startPointerMotion } from "./dawn/motion";
import { ExplorationActions } from "./dawn/exploration/ExplorationActions";
import {
  ExplorationPanels,
  type ActivePanel,
} from "./dawn/exploration/ExplorationPanels";
import { HotspotOverlay } from "./dawn/exploration/HotspotOverlay";
import { fieldNotes, type NoteId } from "./dawn/exploration/content";
import { useDiscoveryProgress } from "./dawn/exploration/progress";
import styles from "./dawn/Dawn.module.scss";

import { SceneryCanvas } from "./SceneryCanvas";
const dawnPlanes = [
  ['[data-scroll-layer="v2-sky"] img'],
  ['[data-scroll-layer="v2-distant"] img'],
  ['[data-scroll-layer="v2-right"] img'],
  ['[data-layer="terrain-surface"] img'],
] as const;
const scene = getScene(1);
// Keep the full WebP/PNG path available on older browsers or a failed decode.
function DawnImage({
  src,
  fallback,
  avif = src.replace(/\.webp$/, ".avif"),
}: {
  src: string;
  fallback?: string;
  avif?: string | null;
}) {
  // React creates the img before attaching it to picture. If src is set
  // then, WebKit downloads both formats. Assign it only once attached.
  const attach = useCallback(
    (image: HTMLImageElement | null) => {
      if (image && image.getAttribute("src") !== src) image.src = src;
    },
    [src],
  );
  return (
    <picture>
      {avif && <source type="image/avif" srcSet={avif} />}
      <img
        src={avif ? undefined : src}
        ref={avif ? attach : undefined}
        data-fallback={fallback}
        alt=""
        decoding="async"
        loading="eager"
      />
    </picture>
  );
}

function SceneImage({ layer }: { layer: SceneLayerConfig }) {
  return (
    <DawnImage
      src={layer.webSrc ? sceneArt(layer.webSrc) : layer.src}
      fallback={layer.src}
      avif={layer.id === "pollen" || !layer.webSrc ? null : undefined}
    />
  );
}

function Layer({ layer }: { layer: SceneLayerConfig }) {
  return (
    <div
      className={`${styles.position} ${styles[layer.id] || ""}`}
      data-layer={layer.id}
      style={{ zIndex: layer.order }}
    >
      <div className={styles.scrollTransform} data-scroll-layer={layer.id}>
        <div className={styles.pointerTransform} data-pointer-layer={layer.id}>
          <div className={styles.microTransform} data-micro-layer={layer.id}>
            <SceneImage layer={layer} />
          </div>
        </div>
      </div>
    </div>
  );
}

const distantLayer = scene.layers.find(
  (layer) => layer.id === "sauropod-upright",
)!;
const heroLayer = scene.layers.find((layer) => layer.id === "sauropod-hero")!;
const worldLayerIds = new Set(["valley-base", distantLayer.id, heroLayer.id]);

function DepthPlane({ name, ready }: { name: DawnDepthName; ready: boolean }) {
  const asset = dawnDepth[name].asset;
  const src = sceneArt(`/assets-optimized/scene-01/${asset}.webp`);
  return (
    <div
      className={`${styles.depthPlane} ${styles[`depth_${name}`]} ${ready ? styles.depthReady : ""}`}
      data-scroll-layer={`v2-${name}`}
      data-layer={asset}
    >
      <div className={styles.depthPointer} data-pointer-layer={`v2-${name}`}>
        <div className={styles.registeredFrame}>
          <DawnImage
            src={src}
            avif={name === "branch" ? null : undefined}
            fallback={`/scene-01/${asset}.png`}
          />
        </div>
      </div>
    </div>
  );
}

function GroundedWorld({
  ambientActive,
  idleRef,
  depthReady,
}: {
  ambientActive: boolean;
  idleRef: RefObject<HTMLDivElement | null>;
  depthReady: boolean;
}) {
  return (
    <>
      {depthReady && (
        <SceneryCanvas planes={dawnPlanes} moving={ambientActive} />
      )}
      <DepthPlane name="sky" ready={depthReady} />
      <DepthPlane name="distant" ready={depthReady} />
      <DepthPlane name="right" ready={depthReady} />
      <div className={styles.worldCamera} data-scroll-layer="world-camera">
        <div className={styles.worldIdle} ref={idleRef} data-idle-camera="dawn">
          <div
            className={styles.worldPointer}
            data-pointer-layer="world-camera"
          >
            <div className={styles.registeredFrame}>
              <div
                className={`${styles.terrainSurface} ${depthReady ? styles.depthReady : ""}`}
                data-layer="terrain-surface"
                data-terrain="river ridge jungle cliff bank"
              >
                <img
                  className={styles.terrainImage}
                  src={sceneArt(
                    "/assets-optimized/scene-01/s01-terrain-v2.webp",
                  )}
                  alt=""
                  decoding="async"
                  data-fallback="/scene-01/s01-terrain-v2.png"
                />
                <LivingWaterV2 active={ambientActive && depthReady} />
              </div>
              <div
                className={`${styles.valleyMist} ${depthReady ? styles.depthReady : ""}`}
                data-layer="s01-valley-mist"
              >
                <DawnImage
                  src={sceneArt(
                    "/assets-optimized/scene-01/s01-valley-mist.webp",
                  )}
                  fallback="/scene-01/s01-valley-mist.png"
                />
              </div>
              <div
                className={styles.distantFigure}
                data-layer={distantLayer.id}
              >
                <span className={styles.ambientShadow} />
                <span
                  className={`${styles.footShadow} ${styles.distantRear}`}
                />
                <span
                  className={`${styles.footShadow} ${styles.distantFront}`}
                />
                <SceneImage layer={distantLayer} />
              </div>
              <div className={styles.heroFigure} data-layer={heroLayer.id}>
                <span className={styles.ambientShadow} />
                <span className={`${styles.footShadow} ${styles.heroRear}`} />
                <span className={`${styles.footShadow} ${styles.heroMiddle}`} />
                <span className={`${styles.footShadow} ${styles.heroFront}`} />
                <SceneImage layer={heroLayer} />
              </div>
              <div
                className={styles.footOccluder}
                data-world-detail="fern-rock-cluster"
              >
                <DawnImage
                  src="/source-library/assets/geology/fern-rock-cluster.png"
                  avif="/assets-optimized/scene-01/fern-rock-cluster.avif"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <DepthPlane name="side" ready={depthReady} />
      <DepthPlane name="fern" ready={depthReady} />
      <DepthPlane name="branch" ready={depthReady} />
    </>
  );
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function Scene01DawnOfTitans() {
  const idleRef = useRef<HTMLDivElement>(null);
  const { ref: sectionRef, near: resident } =
    useNearViewport<HTMLElement>(true);
  const viewportRef = useRef<HTMLDivElement>(null);
  const panelScrollRef = useRef(0);
  const focusReturnRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const { hash } = useLocation();
  const opensDawn = !scenes.some(
    (chapter) => chapter.id !== 1 && hash === "#" + chapter.slug,
  );
  const [near, setNear] = useState(true);
  const [tabVisible, setTabVisible] = useState(!document.hidden);
  const [panel, setPanel] = useState<ActivePanel>(null);
  const [panelClosing, setPanelClosing] = useState(false);
  const [selectedId, setSelectedId] = useState<NoteId>("s01-neck");
  const [noteVisible, setNoteVisible] = useState(false);
  const [hotspotsVisible, setHotspotsVisible] = useState(false);
  const [phase, setPhase] = useState("Awakening");
  const { motionEnabled, quality } = usePreferences();
  const { progress, discover, exploreChapter } = useDiscoveryProgress();
  const scrollTo = useScrollController();
  const setScrollPaused = useScrollPause();
  const reduced = useReducedMotion();
  const animate = motionEnabled && quality === "full" && !reduced;
  const loadPhase = useDawnReady(stageRef, animate && opensDawn);
  const artReady = loadPhase === "painting" || loadPhase === "ready";
  const ambientActive = animate && near && tabVisible && panel === null;
  useIdleCamera(idleRef, animate, ambientActive, "dawn");
  const previouslyAnimated = useRef(animate);
  const animatedEnd = useRef(0);

  const openPanel = (next: Exclude<ActivePanel, null>) => {
    if (panel === null) {
      panelScrollRef.current = window.scrollY;
      focusReturnRef.current = document.activeElement as HTMLElement | null;
      setScrollPaused(true);
    }
    setPanelClosing(false);
    setPanel(next);
  };
  const openNote = (id: NoteId, trigger?: HTMLElement) => {
    if (panel === null) {
      panelScrollRef.current = window.scrollY;
      focusReturnRef.current =
        trigger || (document.activeElement as HTMLElement | null);
      setScrollPaused(true);
    }
    setPanelClosing(false);
    setSelectedId(id);
    discover(id);
    setPanel("note");
  };
  const closePanel = useCallback(() => {
    if (panel !== null && !panelClosing) setPanelClosing(true);
  }, [panel, panelClosing]);
  const finishClose = useCallback(() => {
    setPanel(null);
    setPanelClosing(false);
    const savedY = panelScrollRef.current;
    if (!animate) {
      setScrollPaused(false, savedY);
      focusReturnRef.current?.focus({ preventScroll: true });
      return;
    }
    requestAnimationFrame(() => {
      setScrollPaused(false, savedY);
      requestAnimationFrame(() =>
        focusReturnRef.current?.focus({ preventScroll: true }),
      );
    });
  }, [animate, setScrollPaused]);

  useEffect(() => () => setScrollPaused(false), [setScrollPaused]);

  useEffect(() => {
    const wasAnimated = previouslyAnimated.current;
    previouslyAnimated.current = animate;
    if (!wasAnimated || animate || !sectionRef.current) return;
    const section = sectionRef.current;
    if (
      window.scrollY <= section.offsetTop ||
      window.scrollY >= animatedEnd.current
    )
      return;
    const frame = requestAnimationFrame(() => {
      window.scrollTo(0, section.offsetTop);
      section.dataset.progress = "0";
      setPhase("Awakening");
    });
    return () => cancelAnimationFrame(frame);
  }, [sectionRef, animate]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [sectionRef]);
  useEffect(() => {
    const update = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  useEffect(() => {
    if (!animate) {
      setNoteVisible(true);
      setHotspotsVisible(true);
    }
  }, [animate]);

  useEffect(() => {
    if (
      !animate ||
      !near ||
      !tabVisible ||
      panel !== null ||
      window.matchMedia("(pointer: coarse)").matches ||
      !sectionRef.current
    )
      return;
    return startPointerMotion(sectionRef.current, scene.layers);
  }, [sectionRef, animate, near, tabVisible, panel, artReady]);
  useEffect(() => {
    if (animate) return;
    sectionRef.current
      ?.querySelectorAll<HTMLElement>("[data-pointer-layer]")
      .forEach((node) => {
        node.style.transform = "";
      });
  }, [sectionRef, animate]);

  useEffect(() => {
    if (animate) return;
    const update = () => {
      const section = sectionRef.current;
      if (section && section.getBoundingClientRect().bottom <= 0)
        exploreChapter(1);
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, [sectionRef, animate, exploreChapter]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!animate || !artReady || !section) return;
    animatedEnd.current =
      section.offsetTop + section.offsetHeight - window.innerHeight;
    const cleanup = createDawnTimeline(section, (value) => {
      section.dataset.progress = String(Math.round(value * 100));
      const next =
        value < 0.2
          ? "Awakening"
          : value < 0.45
            ? "Through the Forest"
            : value < 0.75
              ? "Dawn of Titans"
              : value < 0.9
                ? "Meet the Giant"
                : "Enter the Ancient Forest";
      setPhase((prior) => (prior === next ? prior : next));
      const visible = value >= 0.55 && value < 0.89;
      setNoteVisible((prior) => (prior === visible ? prior : visible));
      const pointsVisible = value >= 0.48 && value < 0.88;
      setHotspotsVisible((prior) =>
        prior === pointsVisible ? prior : pointsVisible,
      );
      if (value >= 0.92) exploreChapter(1);
    });
    section.dataset.timelineReady = "true";
    return () => {
      delete section.dataset.timelineReady;
      cleanup();
    };
  }, [sectionRef, animate, artReady, exploreChapter]);

  const begin = () => {
    const section = sectionRef.current;
    if (section) scrollTo(section.offsetTop + window.innerHeight * 0.72);
  };
  return (
    <section
      id="dawn-of-titans"
      ref={sectionRef}
      className={`${styles.scene} ${animate ? "" : styles.static} ${ambientActive ? styles.playing : ""}`}
      data-scene="01"
      data-motion={animate ? "enabled" : "off"}
      data-phase={phase}
      data-progress="0"
      data-panel-open={panel || "none"}
      aria-label="Dawn of Titans"
    >
      {opensDawn && loadPhase !== "ready" && (
        <ExpeditionLoader failed={loadPhase === "failed"} />
      )}
      <div id="dawn-viewport" ref={viewportRef} className={styles.viewport}>
        <div ref={stageRef} className={styles.stage} hidden={!resident}>
          <GroundedWorld
            ambientActive={ambientActive}
            idleRef={idleRef}
            depthReady={artReady}
          />
          {scene.layers
            .filter((layer) => !worldLayerIds.has(layer.id))
            .map((layer) => (
              <Layer key={layer.id} layer={layer} />
            ))}
          <div
            className={`${styles.position} ${styles.extraLeaf}`}
            data-layer="extra-leaf"
            style={{ zIndex: 54 }}
          >
            <div
              className={styles.scrollTransform}
              data-scroll-layer="extra-leaf"
            >
              <div
                className={styles.pointerTransform}
                data-pointer-layer="extra-leaf"
              >
                <div className={styles.microTransform}>
                  <DawnImage
                    src="/source-library/assets/vegetation/large-leaf-plant.png"
                    avif="/assets-optimized/scene-01/large-leaf-plant.avif"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className={styles.transitionVeil} data-transition />
        </div>
        <HotspotOverlay
          viewportRef={viewportRef}
          active={
            artReady &&
            (!animate || hotspotsVisible) &&
            (panel === null || panel === "note")
          }
          interactive={panel === null}
          selectedId={panel === "note" ? selectedId : null}
          discovered={progress.discoveredNoteIds}
          onSelect={openNote}
        />
        <div className={styles.heroCopy} data-hero-copy>
          <p className={styles.overline}>PRIMAL / CHAPTER 01</p>
          <h1>
            Before
            <br />
            <em>Humanity.</em>
          </h1>
          <p className={styles.intro}>
            Enter a world that existed long before us.
          </p>
          <button className={styles.begin} onClick={begin}>
            Begin expedition <span aria-hidden="true">↓</span>
          </button>
        </div>
        <div className={styles.chapterCopy} data-chapter-copy>
          <p className={styles.overline}>THE JURASSIC / CHAPTER 01</p>
          <h2>
            Dawn of
            <br />
            <em>Titans</em>
          </h2>
          <p>
            A valley shaped by water and time. Meet the giants of the Jurassic.
          </p>
        </div>
        <ExplorationActions
          visible={!animate || noteVisible}
          discoveries={
            fieldNotes.filter((note) =>
              progress.discoveredNoteIds.includes(note.id),
            ).length
          }
          onNote={() => openNote("s01-neck")}
          onCompare={() => openPanel("compare")}
          onJournal={() => openPanel("journal")}
        />
        <div className={styles.bottomRail}>
          <div className={styles.sceneIndex} data-chapter-indicator>
            <span>01</span>
            <span className={styles.divider} />
            {String(chapterCount).padStart(2, "0")}
          </div>
          <div className={styles.era}>
            JURASSIC PERIOD <span>·</span> SAUROPODA
          </div>
          <div className={styles.scrollCue}>
            SCROLL TO EXPLORE <span aria-hidden="true">↓</span>
          </div>
        </div>
      </div>
      {panel !== null && (
        <ExplorationPanels
          panel={panel}
          selectedId={selectedId}
          discovered={progress.discoveredNoteIds}
          exploredChapters={progress.exploredChapterIds.length}
          closing={panelClosing}
          motionDisabled={!animate}
          onClose={closePanel}
          onClosed={finishClose}
          onOpenNote={openNote}
        />
      )}
    </section>
  );
}
