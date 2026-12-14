import { useEffect, useRef, useState, type CSSProperties } from "react";
import { chapterCount, getScene } from "../config/scenes";
import { useScrollPause } from "../animations/ScrollRuntime";
import { kingNotes, type NoteId } from "./dawn/exploration/content";
import { ExplorationActions } from "./dawn/exploration/ExplorationActions";
import {
  ExplorationPanels,
  type ActivePanel,
} from "./dawn/exploration/ExplorationPanels";
import { useDiscoveryProgress } from "./dawn/exploration/progress";
import { usePreferences } from "../features/preferences";
import { useNearViewport } from "../hooks/useNearViewport";
import { kingLayers } from "./king/assets";
import type { KingRenderer } from "./king/kingRenderer";
import { cinematicLayout, type KingPhase } from "./king/cinematic-timeline.mjs";
import { kingChapterProgress } from "./king/kingMotion";
import { placeKingShadows } from "./king/kingShadow";
import { KingHotspots, updateKingHotspots } from "./king/KingHotspots";
import { KingScaleComparison } from "./king/KingScaleComparison";
import styles from "./king/King.module.scss";

const scene = getScene(6);
const phaseCopy: Record<KingPhase, { title: string; description: string }> = {
  valley: {
    title: "The King of the Cretaceous",
    description:
      "Across the volcanic valley, a final giant waits beyond the rocks.",
  },
  encounter: {
    title: "The Predator Revealed",
    description: "A massive head emerges from the shelter of the stone.",
  },
  king: {
    title: "The Last King",
    description: "Tyrannosaurus stands in full against the fire-lit landscape.",
  },
};

export function Scene06TheKingOfTheCretaceous() {
  const { ref, near } = useNearViewport<HTMLElement>();
  const { motionEnabled, quality } = usePreferences();
  const [ready, setReady] = useState(false);
  const [assetError, setAssetError] = useState(false);
  const [phase, setPhase] = useState<KingPhase>("valley");
  const [museumVisible, setMuseumVisible] = useState(false);
  const museumVisibleRef = useRef(false);
  const [panel, setPanel] = useState<ActivePanel>(null);
  const [closing, setClosing] = useState(false);
  const [selectedId, setSelectedId] = useState<NoteId>("s06-skull");
  const panelOpenRef = useRef(false);
  panelOpenRef.current = panel !== null;
  const setScrollPaused = useScrollPause();
  const {
    progress: discovery,
    discover,
    exploreChapter,
  } = useDiscoveryProgress();
  const focusRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef(0);
  const phaseRef = useRef(phase);
  const viewportRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef({
    activeSince: 0,
    totalPaused: 0,
    pauseBegan: 0,
    lastSeconds: 0,
  });
  phaseRef.current = phase;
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
      // The scene RAF must re-enable its projected marker after the panel unmounts.
      requestAnimationFrame(() =>
        focusRef.current?.focus({ preventScroll: true }),
      );
    });
  };
  useEffect(() => () => setScrollPaused(false), [setScrollPaused]);
  useEffect(() => {
    if (near && museumVisible) exploreChapter(6);
  }, [near, museumVisible, exploreChapter]);

  useEffect(() => {
    if (!near || ready) return;
    let cancelled = false;
    void Promise.all(
      kingLayers.map(async ({ src }) => {
        const image = new Image();
        image.src = src;
        try {
          await image.decode();
          return image.naturalWidth > 0;
        } catch {
          return image.complete && image.naturalWidth > 0;
        }
      }),
    ).then((results) => {
      if (cancelled) return;
      setReady(results.every(Boolean));
      setAssetError(results.some((loaded) => !loaded));
    });
    return () => {
      cancelled = true;
    };
  }, [near, ready]);

  useEffect(() => {
    if (location.hash !== `#${scene.slug}`) return;
    let initialY = scrollY;
    const jump = () => {
      ref.current?.scrollIntoView({ behavior: "instant" });
      initialY = scrollY;
    };
    const frame = requestAnimationFrame(jump);
    const settle = window.setTimeout(() => {
      if (Math.abs(scrollY - initialY) > 20) return;
      const bounds = ref.current?.getBoundingClientRect();
      if (bounds && (bounds.bottom <= 0 || bounds.top >= innerHeight)) jump();
    }, 400);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
    };
  }, [ref]);

  useEffect(() => {
    const section = ref.current;
    const viewport = viewportRef.current;
    if (!section || !viewport || !near || !ready) return;
    const world = viewport.querySelector<HTMLElement>("[data-king-world]");
    const canvas =
      viewport.querySelector<HTMLCanvasElement>("[data-king-canvas]");
    if (!world || !canvas) return;
    const nodes = new Map(
      [...viewport.querySelectorAll<HTMLImageElement>("[data-king-layer]")].map(
        (node) => [node.dataset.kingLayer, node],
      ),
    );
    const shadows = viewport.querySelector<SVGSVGElement>(
      "[data-king-shadows]",
    );
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
    const pointerEnabled = () =>
      motionEnabled &&
      quality === "full" &&
      !reduced.matches &&
      finePointer.matches &&
      !document.hidden;
    let targetX = 0;
    let targetY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let previousTime = 0;
    let frame = 0;
    let renderer: KingRenderer | null = null;
    let disposed = false;
    const clock = clockRef.current;
    let renderedFrames = 0;
    let lastTick = 0;
    let timingCount = 0;
    const frameTimes = new Float32Array(240);
    const isActive = () => {
      const bounds = section.getBoundingClientRect();
      return !document.hidden && bounds.top < innerHeight && bounds.bottom > 0;
    };
    const setFallback = () => {
      world.dataset.gpuActive = "false";
      section.dataset.kingRenderer = "static";
      delete section.dataset.kingFrames;
      delete section.dataset.kingElapsed;
    };
    const initRenderer = async () => {
      try {
        const { createKingRenderer } = await import("./king/kingRenderer");
        const instance = await createKingRenderer(
          canvas,
          nodes as Map<string, HTMLImageElement>,
        );
        if (disposed) {
          instance.dispose();
          return;
        }
        renderer = instance;
        schedule();
      } catch (error) {
        console.warn("Chapter 06 WebGL fallback", error);
        setFallback();
      }
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      if (!clock.pauseBegan) clock.pauseBegan = performance.now();
      renderer?.dispose();
      renderer = null;
      setFallback();
    };
    const onContextRestored = () => {
      if (!disposed) void initRenderer();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !pointerEnabled()) return;
      const bounds = viewport.getBoundingClientRect();
      const inside =
        event.clientX >= bounds.left &&
        event.clientX <= bounds.right &&
        event.clientY >= bounds.top &&
        event.clientY <= bounds.bottom;
      targetX = inside
        ? Math.max(
            -1,
            Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1),
          )
        : 0;
      targetY = inside
        ? Math.max(
            -1,
            Math.min(1, ((event.clientY - bounds.top) / bounds.height) * 2 - 1),
          )
        : 0;
      schedule();
    };
    const resetPointer = () => {
      targetX = 0;
      targetY = 0;
      schedule();
    };
    const update = (now: number) => {
      frame = 0;
      if (!pointerEnabled()) {
        targetX = 0;
        targetY = 0;
        smoothX = 0;
        smoothY = 0;
      } else {
        const elapsed = previousTime ? Math.min(64, now - previousTime) : 16;
        const blend = 1 - Math.exp(-elapsed / 110);
        smoothX += (targetX - smoothX) * blend;
        smoothY += (targetY - smoothY) * blend;
        if (Math.abs(targetX - smoothX) < 0.001) smoothX = targetX;
        if (Math.abs(targetY - smoothY) < 0.001) smoothY = targetY;
      }
      previousTime = now;
      const active = isActive();
      const ticking =
        active && renderer !== null && motionEnabled && !reduced.matches;
      if (!ticking && !clock.pauseBegan) clock.pauseBegan = now;
      if (ticking && clock.pauseBegan) {
        clock.totalPaused += now - clock.pauseBegan;
        clock.pauseBegan = 0;
      }
      if (!clock.activeSince) clock.activeSince = now;
      if (ticking)
        clock.lastSeconds =
          (now - clock.activeSince - clock.totalPaused) / 1000;
      if (ticking && lastTick && now - lastTick < 100) {
        frameTimes[timingCount % frameTimes.length] = now - lastTick;
        timingCount++;
      }
      lastTick = ticking ? now : 0;
      const bounds = section.getBoundingClientRect();
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;
      if (!width || !height) return;
      const progress = kingChapterProgress(bounds.top, bounds.height, height);
      const layout = cinematicLayout(width, height, progress, {
        pointerX: smoothX,
        pointerY: smoothY,
      });
      for (const layer of kingLayers) {
        const node = nodes.get(layer.id);
        if (!node) continue;
        const rect = layout.rects[layer.id];
        node.style.transform = `translate3d(${rect.x.toFixed(2)}px, ${rect.y.toFixed(2)}px, 0) scale(${rect.scale.toFixed(6)})`;
        const visible =
          layer.id === "master"
            ? layout.cinematic.shot === "full"
            : layer.id === "closeup"
              ? layout.cinematic.shot === "closeup"
              : true;
        node.style.visibility = visible ? "visible" : "hidden";
        node.dataset.kingVisible = String(visible);
      }
      if (shadows) placeKingShadows(shadows, layout);
      if (renderer && active) {
        try {
          renderer.render(
            layout,
            clock.lastSeconds,
            !motionEnabled || reduced.matches,
            quality,
          );
          if (world.dataset.gpuActive !== "true") {
            world.dataset.gpuActive = "true";
            section.dataset.kingRenderer = "webgl";
          }
          renderedFrames++;
          if (renderedFrames % 60 === 0) {
            const stats = renderer.stats();
            section.dataset.kingFrameMs = stats.medianMs.toFixed(2);
            section.dataset.kingFrames = String(stats.frames);
            section.dataset.kingElapsed = clock.lastSeconds.toFixed(2);
            section.dataset.kingDraws = String(stats.lastDraws);
            section.dataset.kingBuffer = `${stats.bufferWidth}x${stats.bufferHeight}`;
            const sorted = Array.from(
              frameTimes.slice(0, Math.min(timingCount, frameTimes.length)),
            ).sort((a, b) => a - b);
            if (sorted.length) {
              const median = sorted[Math.floor(sorted.length / 2)];
              section.dataset.kingFps = (1000 / median).toFixed(1);
              const mean =
                sorted.reduce((sum, value) => sum + value, 0) / sorted.length;
              section.dataset.kingMeanFps = (1000 / mean).toFixed(1);
              section.dataset.kingP95FrameMs =
                sorted[Math.floor(sorted.length * 0.95)].toFixed(2);
            }
          }
        } catch (error) {
          console.warn("Chapter 06 render fallback", error);
          renderer.dispose();
          renderer = null;
          setFallback();
        }
      }
      updateKingHotspots(
        section,
        viewport,
        renderer,
        layout,
        panelOpenRef.current,
      );
      const nextMuseumVisible =
        active && progress >= 0.87 && layout.cinematic.shot === "full";
      if (museumVisibleRef.current !== nextMuseumVisible) {
        museumVisibleRef.current = nextMuseumVisible;
        setMuseumVisible(nextMuseumVisible);
      }
      section.dataset.kingProgress = (progress * 100).toFixed(2);
      section.dataset.kingShot = layout.cinematic.shot;
      section.dataset.kingPhase = layout.cinematic.phase;
      section.dataset.kingCovered = String(layout.cinematic.covered);
      section.dataset.kingRockProgress =
        layout.cinematic.rockProgress.toFixed(4);
      section.dataset.kingPointerX = layout.camera.pointerX.toFixed(3);
      section.dataset.kingPointerY = layout.camera.pointerY.toFixed(3);
      if (phaseRef.current !== layout.cinematic.phase) {
        phaseRef.current = layout.cinematic.phase;
        setPhase(layout.cinematic.phase);
      }
      if (active && renderer && motionEnabled && !reduced.matches) schedule();
      else if (smoothX !== targetX || smoothY !== targetY) schedule();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    void initRenderer();
    const observer = new ResizeObserver(schedule);
    observer.observe(viewport);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("blur", resetPointer);
    document.addEventListener("pointerleave", resetPointer);
    document.addEventListener("visibilitychange", schedule);
    reduced.addEventListener("change", schedule);
    finePointer.addEventListener("change", schedule);
    schedule();
    return () => {
      disposed = true;
      if (!clock.pauseBegan) clock.pauseBegan = performance.now();
      cancelAnimationFrame(frame);
      renderer?.dispose();
      setFallback();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", resetPointer);
      document.removeEventListener("pointerleave", resetPointer);
      document.removeEventListener("visibilitychange", schedule);
      reduced.removeEventListener("change", schedule);
      finePointer.removeEventListener("change", schedule);
    };
  }, [near, ready, ref, motionEnabled, quality]);

  const copy = phaseCopy[phase];
  return (
    <section
      id={scene.slug}
      ref={ref}
      className={styles.scene}
      data-scene="06"
      data-ready={ready}
      data-asset-error={assetError}
      data-king-progress="0"
      data-king-shot="intro"
      data-king-phase="valley"
      data-king-panel-open={panel !== null}
      aria-label={scene.title}
    >
      <div ref={viewportRef} className={styles.viewport} data-king-viewport>
        {near && (
          <div
            className={styles.world}
            aria-hidden="true"
            data-king-world
            data-gpu-active="false"
          >
            <canvas
              className={styles.canvas}
              data-king-canvas
              aria-hidden="true"
            />
            {kingLayers.map((layer) => (
              <img
                key={layer.id}
                className={styles.layer}
                src={layer.src}
                width={layer.width}
                height={layer.height}
                style={{ zIndex: layer.order } as CSSProperties}
                data-king-layer={layer.id}
                alt=""
                draggable={false}
              />
            ))}
            <svg
              className={styles.shadows}
              data-king-shadows
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="king-contact-shadow">
                  <stop offset="0" stopColor="#0c0907" stopOpacity="0.85" />
                  <stop offset="0.55" stopColor="#0c0907" stopOpacity="0.48" />
                  <stop offset="1" stopColor="#0c0907" stopOpacity="0" />
                </radialGradient>
              </defs>
              {Array.from({ length: 8 }, (_, index) => (
                <ellipse
                  key={index}
                  data-king-shadow
                  fill="url(#king-contact-shadow)"
                />
              ))}
            </svg>
          </div>
        )}
        <div className={styles.copy} data-king-copy>
          <p className={styles.overline}>THE CRETACEOUS / CHAPTER 06</p>
          <h2 id={`${scene.slug}-title`}>{copy.title}</h2>
          <p>{copy.description}</p>
        </div>
        <KingHotspots
          discovered={discovery.discoveredNoteIds}
          onSelect={openNote}
        />
        <ExplorationActions
          visible={near && ready && museumVisible && panel === null}
          discoveries={
            kingNotes.filter((note) =>
              discovery.discoveredNoteIds.includes(note.id),
            ).length
          }
          total={kingNotes.length}
          heading="EXPLORE THE LAST KING"
          hint="Select a point on the animal or browse all field notes."
          compareHint="Compare T. rex with a human."
          variant="king"
          notes={kingNotes}
          onNoteSelect={(id, trigger) => openNote(id as NoteId, trigger)}
          onNote={() => openNote("s06-skull")}
          onCompare={() => openPanel("compare")}
          onJournal={() => openPanel("journal")}
        />
        <div className={styles.rail} aria-hidden="true">
          <span data-chapter-indicator>
            06 <b>/</b> {String(chapterCount).padStart(2, "0")}
          </span>
          <span>THE KING OF THE CRETACEOUS</span>
        </div>
      </div>
      {panel !== null && (
        <ExplorationPanels
          panel={panel}
          selectedId={selectedId}
          discovered={discovery.discoveredNoteIds}
          exploredChapters={discovery.exploredChapterIds.length}
          closing={closing}
          motionDisabled={
            !motionEnabled ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
          }
          onClose={() => setClosing(true)}
          onClosed={finishClose}
          onOpenNote={openNote}
          notes={kingNotes}
          chapter={6}
          chapterTitle="The King of the Cretaceous"
          compareContent={<KingScaleComparison />}
        />
      )}
    </section>
  );
}
