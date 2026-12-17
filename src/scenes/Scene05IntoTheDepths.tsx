import { sceneArt } from "./mobileArt";
import { useEffect, useRef, useState } from "react";
import { chapterCount } from "../config/scenes";
import { useScrollPause } from "../animations/ScrollRuntime";
import { oceanNotes, type NoteId } from "./dawn/exploration/content";
import { ExplorationActions } from "./dawn/exploration/ExplorationActions";
import {
  ExplorationPanels,
  type ActivePanel,
} from "./dawn/exploration/ExplorationPanels";
import { useDiscoveryProgress } from "./dawn/exploration/progress";
import { usePreferences } from "../features/preferences";
import { useNearViewport } from "../hooks/useNearViewport";
import {
  createOceanEnvironment,
  type OceanEnvironment,
} from "./ocean/oceanEnvironment";
import {
  oceanChapterProgress,
  oceanPointerAmplitudes,
  sampleOcean,
} from "./ocean/oceanMotion";
import type { MosasaurRenderer } from "./ocean/mosasaurRenderer";
import {
  OceanHotspots,
  oceanMuseumState,
  updateOceanHotspots,
} from "./ocean/OceanHotspots";
import { OceanScaleComparison } from "./ocean/OceanScaleComparison";
import styles from "./ocean/Ocean.module.scss";

const assetRoot = "/assets-optimized/scene-05";
const image = (name: string) => sceneArt(`${assetRoot}/s05-${name}.webp`);

const layers = [
  { id: "base", src: image("ocean-base") },
  { id: "fishFar", src: image("fish-b") },
  { id: "mosasaur", src: image("mosasaur-master") },
  { id: "midground", src: image("rocks-midground") },
  { id: "fishNear", src: image("fish-a") },
  { id: "fishNearB", src: image("fish-b") },
  { id: "rockLeft", src: image("rock-left") },
  { id: "rockRight", src: image("rock-right") },
] as const;

type LayerId = (typeof layers)[number]["id"];

function OceanLayer({ id, src }: { id: LayerId; src: string }) {
  return (
    <div
      className={`${styles.layer} ${styles[id]}`}
      data-ocean-layer={id}
      aria-hidden="true"
    >
      <div className={styles.layout}>
        <div className={styles.scroll}>
          <div className={styles.pointer}>
            <div className={styles.idle}>
              <img
                src={src}
                alt=""
                draggable="false"
                className={id === "mosasaur" ? styles.rigFallback : undefined}
                data-ocean-animal={id === "mosasaur" ? "true" : undefined}
              />
              {id === "base" && (
                <>
                  <canvas className={styles.surfaceCanvas} data-ocean-surface />
                  <div className={styles.sunRays} data-ocean-rays />
                </>
              )}
              {(id === "base" ||
                id === "midground" ||
                id === "rockLeft" ||
                id === "rockRight") && (
                <div className={styles.caustics} data-ocean-caustics={id} />
              )}
              {id === "mosasaur" && (
                <canvas className={styles.rigCanvas} data-ocean-rig />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Scene05IntoTheDepths() {
  const { ref, near } = useNearViewport<HTMLElement>();
  const [ready, setReady] = useState(false);
  const [copy, setCopy] = useState<"ancient" | "leviathan">("ancient");
  const copyRef = useRef(copy);
  const natureTimeRef = useRef(0);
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
  const [selectedId, setSelectedId] = useState<NoteId>("s05-ocean");
  const [museumMode, setMuseumMode] = useState<
    "none" | "ancient" | "leviathan"
  >("none");
  const museumModeRef = useRef(museumMode);
  const inspectionRef = useRef(false);
  const panelOpenRef = useRef(false);
  const scheduleRef = useRef<(() => void) | null>(null);
  const focusRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef(0);
  inspectionRef.current = panel !== null || hovered;
  panelOpenRef.current = panel !== null;
  const discoveries = oceanNotes.filter((note) =>
    discovery.discoveredNoteIds.includes(note.id),
  ).length;
  const museumVisible =
    near && ready && museumMode !== "none" && panel === null;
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
  const finishClose = () => {
    setPanel(null);
    setClosing(false);
    requestAnimationFrame(() => {
      focusRef.current?.focus({ preventScroll: true });
      setScrollPaused(false, scrollRef.current);
      scheduleRef.current?.();
    });
  };
  useEffect(() => () => setScrollPaused(false), [setScrollPaused]);
  useEffect(() => {
    if (near && museumMode !== "none") exploreChapter(5);
  }, [near, museumMode, exploreChapter]);
  useEffect(() => {
    scheduleRef.current?.();
  }, [panel, hovered]);

  useEffect(() => {
    if (!near || ready) return;
    let cancelled = false;
    void Promise.all(
      [...new Set(layers.map((layer) => layer.src))].map(async (src) => {
        const resource = new Image();
        resource.src = src;
        try {
          await resource.decode();
          return resource.naturalWidth > 0;
        } catch {
          return resource.complete && resource.naturalWidth > 0;
        }
      }),
    ).then((results) => {
      if (!cancelled && results.every(Boolean)) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [near, ready]);

  useEffect(() => {
    if (window.location.hash !== "#into-the-depths") return;
    let initialJumpY = window.scrollY;
    const jump = () => {
      ref.current?.scrollIntoView({ behavior: "instant" });
      initialJumpY = window.scrollY;
    };
    const frame = requestAnimationFrame(jump);
    const settle = window.setTimeout(() => {
      if (Math.abs(window.scrollY - initialJumpY) > 20) return;
      const rect = ref.current?.getBoundingClientRect();
      if (rect && (rect.bottom <= 0 || rect.top >= innerHeight)) jump();
    }, 400);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
    };
  }, [ref]);

  useEffect(() => {
    const section = ref.current;
    const viewport = section?.querySelector<HTMLElement>(
      "[data-ocean-viewport]",
    );
    if (!section || !viewport || !near || !ready) return;
    const nodes = new Map<LayerId, HTMLElement>();
    section
      .querySelectorAll<HTMLElement>("[data-ocean-layer]")
      .forEach((node) => nodes.set(node.dataset.oceanLayer as LayerId, node));
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let elapsed = 0;
    let previousTime = 0;
    let natureTime = natureTimeRef.current;
    let previousNatureTime = 0;
    let lastRigDraw = -Infinity;
    let lastEffectsDraw = -Infinity;
    let lastMarkerDraw = -Infinity;
    let inspectionBlend = 0;
    let renderer: MosasaurRenderer | null = null;
    let environment: OceanEnvironment | null = null;
    let rendererLoading = false;
    let rendererFailed = false;
    let disposed = false;
    let frame = 0;
    const animalLayer = nodes.get("mosasaur");
    const rigCanvas =
      animalLayer?.querySelector<HTMLCanvasElement>("[data-ocean-rig]");
    const surfaceCanvas = section.querySelector<HTMLCanvasElement>(
      "[data-ocean-surface]",
    );
    const atmosphereCanvas = section.querySelector<HTMLCanvasElement>(
      "[data-ocean-atmosphere]",
    );
    const baseImage = nodes.get("base")?.querySelector("img");
    if (surfaceCanvas && atmosphereCanvas && baseImage) {
      try {
        environment = createOceanEnvironment(
          surfaceCanvas,
          atmosphereCanvas,
          baseImage,
        );
      } catch {
        section.dataset.oceanEffectsFallback = "true";
      }
    }
    const loadRig = () => {
      if (!rigCanvas || rendererLoading || rendererFailed || renderer) return;
      rendererLoading = true;
      void import("./ocean/mosasaurRenderer")
        .then((module) => module.createMosasaurRenderer(rigCanvas))
        .then((created) => {
          rendererLoading = false;
          if (disposed) created.dispose();
          else {
            renderer = created;
            animalLayer!.dataset.rigReady = "true";
            delete animalLayer!.dataset.rigFallback;
            schedule();
          }
        })
        .catch(() => {
          rendererLoading = false;
          rendererFailed = true;
          if (!disposed && animalLayer)
            animalLayer.dataset.rigFallback = "true";
        });
    };
    const onPointerMove = (event: PointerEvent) => {
      if (
        inspectionRef.current ||
        (event.pointerType !== "mouse" && event.pointerType !== "pen")
      )
        return;
      const rect = viewport.getBoundingClientRect();
      pointerX = Math.max(
        -1,
        Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1),
      );
      pointerY = Math.max(
        -1,
        Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1),
      );
      schedule();
    };
    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
      schedule();
    };
    const write = (
      node: HTMLElement | undefined,
      values: Record<string, number | string>,
    ) => {
      if (!node) return;
      for (const [key, value] of Object.entries(values))
        node.style.setProperty(key, String(value));
    };
    const update = (now: number) => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const active =
        rect.bottom > 0 &&
        rect.top < innerHeight &&
        document.visibilityState === "visible";
      const natureMotion = active && motionEnabled && !media.matches;
      const motion = natureMotion && quality === "full";
      const p = oceanChapterProgress(rect.top, rect.height, innerHeight);
      const sample = sampleOcean(p, innerWidth, innerHeight);
      section.dataset.progress = (p * 100).toFixed(2);
      section.dataset.oceanBeat = sample.beat;
      const museum = oceanMuseumState(p, rect.bottom, innerHeight);
      const nextMuseumMode = museum.leviathan
        ? "leviathan"
        : museum.ancient
          ? "ancient"
          : "none";
      if (nextMuseumMode !== museumModeRef.current) {
        museumModeRef.current = nextMuseumMode;
        setMuseumMode(nextMuseumMode);
      }
      section.dataset.oceanMuseumMode = nextMuseumMode;
      inspectionBlend +=
        ((inspectionRef.current ? 1 : 0) - inspectionBlend) * 0.08;
      section.dataset.oceanInspectionBlend = inspectionBlend.toFixed(3);
      section.dataset.oceanRunning = String(motion);
      section.dataset.oceanNatureRunning = String(natureMotion);
      section.style.setProperty(
        "--ocean-intro-opacity",
        String(innerWidth <= 700 ? (p < 0.39 ? 1 : 0) : sample.introOpacity),
      );
      section.style.setProperty(
        "--ocean-finale-opacity",
        String(innerWidth <= 700 ? (p >= 0.76 ? 1 : 0) : sample.finaleOpacity),
      );
      section.style.setProperty(
        "--ocean-entrance-opacity",
        String(sample.entranceOpacity),
      );
      section.style.setProperty(
        "--ocean-mosasaur-opacity",
        String(sample.mosasaurOpacity),
      );
      section.style.setProperty(
        "--ocean-mosasaur-brightness",
        String(sample.mosasaurBrightness),
      );
      section.style.setProperty(
        "--ocean-mosasaur-saturation",
        String(sample.mosasaurSaturation),
      );
      const nextCopy = p < 0.69 ? "ancient" : "leviathan";
      if (copyRef.current !== nextCopy) {
        copyRef.current = nextCopy;
        setCopy(nextCopy);
      }
      if (motion) {
        elapsed += previousTime ? Math.min(40, now - previousTime) : 0;
        previousTime = now;
        smoothX += (pointerX - smoothX) * 0.12;
        smoothY += (pointerY - smoothY) * 0.12;
      } else {
        previousTime = 0;
        smoothX = 0;
        smoothY = 0;
      }
      if (natureMotion) {
        natureTime += previousNatureTime
          ? Math.min(40, now - previousNatureTime)
          : 0;
        previousNatureTime = now;
        natureTimeRef.current = natureTime;
        if (!renderer) loadRig();
      } else previousNatureTime = 0;
      const seconds = natureTime / 1000;
      section.dataset.oceanEffectTime = seconds.toFixed(2);
      section.style.setProperty(
        "--ocean-caustic-x",
        `${natureMotion ? (seconds * 7) % 150 : 0}px`,
      );
      section.style.setProperty(
        "--ocean-caustic-y",
        `${natureMotion ? (seconds * 3.2) % 160 : 0}px`,
      );
      section.style.setProperty(
        "--ocean-caustic-x2",
        `${natureMotion ? -((seconds * 7) % 190) : 0}px`,
      );
      section.style.setProperty(
        "--ocean-caustic-y2",
        `${natureMotion ? (seconds * 2.24) % 180 : 0}px`,
      );
      section.style.setProperty(
        "--ocean-caustic-opacity",
        String(natureMotion ? (quality === "light" ? 0.18 : 0.32) : 0),
      );
      section.style.setProperty(
        "--ocean-sun-x",
        `${natureMotion ? Math.sin(seconds * 0.31) * 9 : 0}px`,
      );
      section.style.setProperty(
        "--ocean-sun-opacity",
        String(natureMotion ? 0.55 + Math.sin(seconds * 0.47) * 0.08 : 0),
      );
      for (const [id, amplitude, speed, phase] of [
        ["fishFar", 18, 0.27, 0],
        ["fishNear", 27, 0.2, 1.8],
        ["fishNearB", 32, 0.24, 3.3],
      ] as const) {
        const x = natureMotion
          ? Math.sin(seconds * speed + phase) * amplitude
          : 0;
        const y = natureMotion
          ? Math.sin(seconds * speed * 0.72 + phase) * 3.5
          : 0;
        write(nodes.get(id), {
          "--ocean-fish-x": `${x}px`,
          "--ocean-fish-y": `${y}px`,
          "--ocean-fish-tilt": `${natureMotion ? Math.sin(seconds * speed + phase) * 0.8 : 0}deg`,
        });
      }
      if (
        natureMotion &&
        environment &&
        natureTime - lastEffectsDraw >= (quality === "light" ? 66 : 33)
      ) {
        environment.draw(seconds, quality, smoothX, smoothY);
        lastEffectsDraw = natureTime;
      }
      if (animalLayer) {
        const rigActive = natureMotion && renderer !== null && !rendererFailed;
        animalLayer.dataset.rigActive = String(rigActive);
        if (
          rigActive &&
          rigCanvas &&
          natureTime - lastRigDraw >= (quality === "light" ? 50 : 33)
        ) {
          const strength =
            (0.62 + sample.reveal * 0.28) * (1 - inspectionBlend * 0.48);
          const lit = quality === "light" ? 0.12 : 0.22;
          const forcedPose = Number(section.dataset.oceanPoseSeconds);
          const forcedLight = Number(section.dataset.oceanLightSeconds);
          const poseSeconds =
            section.hasAttribute("data-ocean-pose-seconds") &&
            Number.isFinite(forcedPose)
              ? forcedPose
              : seconds;
          const lightSeconds =
            section.hasAttribute("data-ocean-light-seconds") &&
            Number.isFinite(forcedLight)
              ? forcedLight
              : seconds;
          const ok = renderer!.draw(
            poseSeconds,
            strength,
            lit,
            quality,
            lightSeconds,
          );
          if (ok) lastRigDraw = natureTime;
          else {
            rendererFailed = true;
            animalLayer.dataset.rigActive = "false";
            animalLayer.dataset.rigFallback = "true";
          }
        }
      }
      const pointerFactor = Math.min(1, Math.max(0.38, innerWidth / 1440));
      const idleEnabled =
        motion && !section.hasAttribute("data-ocean-disable-idle");
      for (const [id, node] of nodes) {
        const amplitude =
          oceanPointerAmplitudes[id === "fishNearB" ? "fishNear" : id];
        const idleFactor =
          id === "base"
            ? 1.5
            : id === "rockLeft" || id === "rockRight"
              ? 4
              : 2.7;
        write(node, {
          "--ocean-pointer-x": `${smoothX * amplitude[0] * pointerFactor}px`,
          "--ocean-pointer-y": `${smoothY * amplitude[1] * pointerFactor}px`,
          "--ocean-idle-x": `${idleEnabled ? Math.sin(elapsed / 3200 + amplitude[0]) * idleFactor * (1 - inspectionBlend * 0.82) : 0}px`,
          "--ocean-idle-y": `${idleEnabled ? Math.sin(elapsed / 4100 + amplitude[1]) * idleFactor * 0.55 * (1 - inspectionBlend * 0.82) : 0}px`,
        });
      }
      write(nodes.get("base"), {
        "--ocean-scroll-y": `${sample.baseY}px`,
        "--ocean-scroll-scale": sample.baseScale,
      });
      write(nodes.get("fishFar"), {
        "--ocean-scroll-x": `${sample.fishFarX}px`,
      });
      write(nodes.get("mosasaur"), {
        "--ocean-scroll-x": `${sample.mosasaurX}px`,
        "--ocean-scroll-y": `${sample.mosasaurY}px`,
        "--ocean-scroll-scale": sample.mosasaurScale,
      });
      write(nodes.get("midground"), {
        "--ocean-scroll-y": `${sample.midgroundY}px`,
      });
      for (const id of ["fishNear", "fishNearB"] as const)
        write(nodes.get(id), { "--ocean-scroll-x": `${sample.fishNearX}px` });
      write(nodes.get("rockLeft"), {
        "--ocean-scroll-x": `${sample.leftRockX}px`,
      });
      write(nodes.get("rockRight"), {
        "--ocean-scroll-x": `${sample.rightRockX}px`,
      });
      if (now - lastMarkerDraw >= 32 || !natureMotion) {
        updateOceanHotspots(section, renderer, p, panelOpenRef.current);
        lastMarkerDraw = now;
      }
      if (natureMotion) frame = requestAnimationFrame(update);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    scheduleRef.current = schedule;
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", schedule);
    media.addEventListener("change", schedule);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerleave", onPointerLeave);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", schedule);
      media.removeEventListener("change", schedule);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerleave", onPointerLeave);
      disposed = true;
      if (scheduleRef.current === schedule) scheduleRef.current = null;
      renderer?.dispose();
      environment?.dispose();
    };
  }, [ref, near, ready, motionEnabled, quality]);

  return (
    <section
      id="into-the-depths"
      ref={ref}
      className={styles.scene}
      data-scene="05"
      data-ready={ready}
      data-progress="0"
      data-ocean-beat="ancient"
      data-ocean-panel-open={panel !== null}
      aria-label="Into the Depths"
    >
      <div className={styles.viewport} data-ocean-viewport>
        {near && ready && (
          <div className={styles.world} data-ocean-world>
            {layers.map((layer) => (
              <OceanLayer key={layer.id} {...layer} />
            ))}
            <canvas className={styles.atmosphereCanvas} data-ocean-atmosphere />
          </div>
        )}
        <OceanHotspots
          discovered={discovery.discoveredNoteIds}
          onSelect={openNote}
          onEngage={setHovered}
        />
        <div className={styles.entrance} aria-hidden="true" />
        <div className={styles.copy}>
          <p className={styles.overline}>THE CRETACEOUS / CHAPTER 05</p>
          <div className={styles.ancientCopy} aria-hidden={copy !== "ancient"}>
            <h2>Into the Depths</h2>
            <p>
              Beyond the ancient rivers stretched vast seas, home to
              extraordinary marine predators.
            </p>
          </div>
          <div
            className={styles.leviathanCopy}
            aria-hidden={copy !== "leviathan"}
          >
            <h2>Leviathan</h2>
            <p>
              From the blue depths emerges one of the great predators of the
              Cretaceous seas.
            </p>
          </div>
        </div>
        <ExplorationActions
          visible={museumVisible}
          discoveries={discoveries}
          total={oceanNotes.length}
          heading="EXPLORE THE DEPTHS"
          hint="Select a highlighted point to learn more."
          compareHint="Compare a large mosasaur with a human."
          variant="ocean"
          notes={oceanNotes}
          onNoteSelect={(id, trigger) => openNote(id as NoteId, trigger)}
          onNote={() =>
            openNote(museumMode === "ancient" ? "s05-ocean" : "s05-jaws")
          }
          onCompare={() => {
            discover("s05-scale");
            openPanel("compare");
          }}
          onJournal={() => openPanel("journal")}
        />
        <div className={styles.rail} aria-hidden="true">
          <span data-chapter-indicator>
            05 <b>/</b> {String(chapterCount).padStart(2, "0")}
          </span>
          <span>INTO THE DEPTHS</span>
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
          notes={oceanNotes}
          chapter={5}
          chapterTitle="Into the Depths"
          compareContent={<OceanScaleComparison />}
        />
      )}
    </section>
  );
}
