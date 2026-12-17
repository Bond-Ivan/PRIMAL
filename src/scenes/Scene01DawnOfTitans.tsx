import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { chapterCount, getScene } from "../config/scenes";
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
const critical = new Set([
  "valley-base",
  "sauropod-hero",
  "tree-massive",
  "canopy-top",
  "dew-leaf",
  "sunbeams",
]);

function SceneImage({
  layer,
  onBaseReady,
}: {
  layer: SceneLayerConfig;
  onBaseReady: () => void;
}) {
  const [fallback, setFallback] = useState(false);
  const [broken, setBroken] = useState(false);
  if (broken) return null;
  const img = (
    <img
      src={layer.src}
      alt=""
      decoding="async"
      loading={critical.has(layer.id) ? "eager" : "lazy"}
      fetchPriority={layer.id === "valley-base" ? "high" : "auto"}
      onLoad={layer.id === "valley-base" ? onBaseReady : undefined}
      onError={() => {
        if (layer.id === "valley-base") onBaseReady();
        if (fallback) setBroken(true);
        else setFallback(true);
      }}
    />
  );
  return fallback || !layer.webSrc ? (
    img
  ) : (
    <picture>
      <source srcSet={layer.webSrc} type="image/webp" />
      {img}
    </picture>
  );
}

function Layer({
  layer,
  onBaseReady,
}: {
  layer: SceneLayerConfig;
  onBaseReady: () => void;
}) {
  return (
    <div
      className={`${styles.position} ${styles[layer.id] || ""}`}
      data-layer={layer.id}
      style={{ zIndex: layer.order }}
    >
      <div className={styles.scrollTransform} data-scroll-layer={layer.id}>
        <div className={styles.pointerTransform} data-pointer-layer={layer.id}>
          <div className={styles.microTransform} data-micro-layer={layer.id}>
            <SceneImage layer={layer} onBaseReady={onBaseReady} />
          </div>
        </div>
      </div>
    </div>
  );
}

const baseLayer = scene.layers.find((layer) => layer.id === "valley-base")!;
const distantLayer = scene.layers.find(
  (layer) => layer.id === "sauropod-upright",
)!;
const heroLayer = scene.layers.find((layer) => layer.id === "sauropod-hero")!;
const worldLayerIds = new Set([baseLayer.id, distantLayer.id, heroLayer.id]);

function DepthPlane({
  name,
  ready,
  onLoaded,
}: {
  name: DawnDepthName;
  ready: boolean;
  onLoaded?: (name: string) => void;
}) {
  const asset = dawnDepth[name].asset;
  return (
    <div
      className={`${styles.depthPlane} ${styles[`depth_${name}`]} ${ready ? styles.depthReady : ""}`}
      data-scroll-layer={`v2-${name}`}
      data-layer={asset}
    >
      <div className={styles.depthPointer} data-pointer-layer={`v2-${name}`}>
        <div className={styles.registeredFrame}>
          <picture>
            <source
              srcSet={`/assets-optimized/scene-01/${asset}.webp`}
              type="image/webp"
            />
            <img
              src={`/scene-01/${asset}.png`}
              alt=""
              decoding="async"
              loading={onLoaded ? "eager" : "lazy"}
              onLoad={() => onLoaded?.(name)}
            />
          </picture>
        </div>
      </div>
    </div>
  );
}

function GroundedWorld({
  baseReady,
  onBaseReady,
  ambientActive,
  idleRef,
  depthReady,
  onDepthLoaded,
}: {
  baseReady: boolean;
  onBaseReady: () => void;
  ambientActive: boolean;
  idleRef: RefObject<HTMLDivElement | null>;
  depthReady: boolean;
  onDepthLoaded: (name: string) => void;
}) {
  return (
    <>
      {depthReady && (
        <SceneryCanvas planes={dawnPlanes} moving={ambientActive} />
      )}
      <DepthPlane name="sky" ready={depthReady} onLoaded={onDepthLoaded} />
      <DepthPlane name="distant" ready={depthReady} onLoaded={onDepthLoaded} />
      <DepthPlane name="right" ready={depthReady} onLoaded={onDepthLoaded} />
      <div className={styles.worldCamera} data-scroll-layer="world-camera">
        <div className={styles.worldIdle} ref={idleRef} data-idle-camera="dawn">
          <div
            className={styles.worldPointer}
            data-pointer-layer="world-camera"
          >
            <div className={styles.registeredFrame}>
              <div
                className={`${styles.valleyBase} ${depthReady ? styles.fallbackHidden : ""}`}
                data-layer={baseLayer.id}
              >
                <SceneImage layer={baseLayer} onBaseReady={onBaseReady} />
              </div>
              <div
                className={`${styles.terrainSurface} ${depthReady ? styles.depthReady : ""}`}
                data-layer="terrain-surface"
                data-terrain="river ridge jungle cliff bank"
              >
                <img
                  className={styles.terrainImage}
                  src="/assets-optimized/scene-01/s01-terrain-v2.webp"
                  alt=""
                  decoding="async"
                  onLoad={() => onDepthLoaded("terrain")}
                />
                <LivingWaterV2 active={ambientActive && depthReady} />
              </div>
              <div
                className={`${styles.valleyMist} ${depthReady ? styles.depthReady : ""}`}
                data-layer="s01-valley-mist"
              >
                <picture>
                  <source
                    srcSet="/assets-optimized/scene-01/s01-valley-mist.webp"
                    type="image/webp"
                  />
                  <img
                    src="/scene-01/s01-valley-mist.png"
                    alt=""
                    decoding="async"
                    loading="eager"
                    onLoad={() => onDepthLoaded("mist")}
                  />
                </picture>
              </div>
              {baseReady && (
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
                  <SceneImage layer={distantLayer} onBaseReady={onBaseReady} />
                </div>
              )}
              <div className={styles.heroFigure} data-layer={heroLayer.id}>
                <span className={styles.ambientShadow} />
                <span className={`${styles.footShadow} ${styles.heroRear}`} />
                <span className={`${styles.footShadow} ${styles.heroMiddle}`} />
                <span className={`${styles.footShadow} ${styles.heroFront}`} />
                <SceneImage layer={heroLayer} onBaseReady={onBaseReady} />
              </div>
              <div
                className={styles.footOccluder}
                data-world-detail="fern-rock-cluster"
              >
                <img
                  src="/source-library/assets/geology/fern-rock-cluster.png"
                  alt=""
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <DepthPlane name="side" ready={depthReady} onLoaded={onDepthLoaded} />
      <DepthPlane name="fern" ready={depthReady} onLoaded={onDepthLoaded} />
      <DepthPlane name="branch" ready={depthReady} onLoaded={onDepthLoaded} />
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
  const [baseReady, setBaseReady] = useState(false);
  const [depthReady, setDepthReady] = useState(false);
  const loadedDepth = useRef(new Set<string>());
  const onDepthLoaded = useCallback((name: string) => {
    loadedDepth.current.add(name);
    if (loadedDepth.current.size === 8) setDepthReady(true);
  }, []);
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
  }, [sectionRef, animate, near, tabVisible, panel, baseReady]);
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
    if (!animate || !baseReady || !section) return;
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
  }, [sectionRef, animate, baseReady, exploreChapter]);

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
      <div id="dawn-viewport" ref={viewportRef} className={styles.viewport}>
        <div className={styles.stage} hidden={!resident}>
          <GroundedWorld
            baseReady={baseReady}
            onBaseReady={() => setBaseReady(true)}
            ambientActive={ambientActive}
            idleRef={idleRef}
            depthReady={depthReady}
            onDepthLoaded={onDepthLoaded}
          />
          {scene.layers
            .filter(
              (layer) =>
                !worldLayerIds.has(layer.id) &&
                (baseReady || critical.has(layer.id)),
            )
            .map((layer) => (
              <Layer
                key={layer.id}
                layer={layer}
                onBaseReady={() => setBaseReady(true)}
              />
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
                  <img
                    src="/source-library/assets/vegetation/large-leaf-plant.png"
                    alt=""
                    loading="lazy"
                    decoding="async"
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
            baseReady &&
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
