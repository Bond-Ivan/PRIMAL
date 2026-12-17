import { sceneArt } from "../mobileArt";
import { SceneryCanvas } from "../SceneryCanvas";
import { riverPlanes } from "./riverConfig";
import { useEffect, useRef, useState, type RefObject } from "react";
import { usePreferences } from "../../features/preferences";
import { RIVER_ASSET_ROOT, riverLayers } from "./riverConfig";
import { sampleRiverLayer } from "./riverMotion";
import { sampleCrocodilian } from "./crocodilianMotion";
import {
  chapterScrollProgress,
  sampleRiverChapter,
} from "./riverChapterTimeline";
import {
  createRiverWaterRuntime,
  type RiverWaterRuntime,
} from "./riverWaterRuntime";
import styles from "./Crocodilian.module.scss";

const approved = (id: string) => sceneArt(`${RIVER_ASSET_ROOT}/s04-${id}.png`);
const mask = (name: string) => sceneArt(`${RIVER_ASSET_ROOT}/s04-${name}.png`);

function Canopy() {
  return (
    <div className={styles.canopy} data-croc-motion="canopy">
      <div className={styles.scroll}>
        <div className={styles.pointer}>
          <div className={styles.idle}>
            <img
              src={approved("a01")}
              alt=""
              draggable="false"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CrocodilianEpisode({
  chapterRef,
  chapterTimeRef,
  near,
}: {
  chapterRef: RefObject<HTMLElement | null>;
  chapterTimeRef: RefObject<number>;
  near: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { motionEnabled, quality } = usePreferences();
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const water = useRef<RiverWaterRuntime | null>(null);
  const burstTime = useRef<number | null>(null);
  const burstCount = useRef(0);
  const previousProgress = useRef<number | null>(null);
  const pointer = useRef({ targetX: 0, targetY: 0, x: 0, y: 0 });
  const droplets = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    if (!near || ready) return;
    let cancelled = false;
    void Promise.all(
      [
        mask("river-cloudless-plate"),
        mask("river-surface-mask"),
        mask("sky-clouds"),
        mask("mountain-far"),
        mask("mountain-mid"),
        mask("mountain-near"),
        mask("foreground-river-rocks"),
        approved("a01"),
        approved("a02"),
        approved("a03"),
        approved("a04"),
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
    if (!near || !ready || !motionEnabled || reduced) return;
    const canvas =
      ref.current?.querySelector<HTMLCanvasElement>("[data-river-water]");
    const space = canvas?.parentElement;
    if (!canvas || !space) return;
    let cancelled = false;
    void createRiverWaterRuntime(canvas, space, "crocodilian").then(
      (runtime) => {
        if (cancelled) runtime?.dispose();
        else water.current = runtime;
      },
    );
    return () => {
      cancelled = true;
      water.current?.dispose();
      water.current = null;
    };
  }, [ref, near, ready, motionEnabled, reduced]);

  useEffect(() => {
    const section = ref.current;
    if (!section || !near) return;
    const viewport = section.querySelector<HTMLElement>(
      "[data-croc-viewport]",
    )!;
    const space = section.querySelector<HTMLElement>("[data-croc-space]")!;
    const pointerTarget =
      chapterRef.current?.querySelector<HTMLElement>("[data-river-viewport]") ??
      viewport;
    const layers = riverLayers.flatMap((layer) => {
      const node = section.querySelector<HTMLElement>(
        `[data-croc-motion="${layer.id}"]`,
      );
      return node ? [{ ...layer, node }] : [];
    });
    const running = ready && inView && visible && motionEnabled && !reduced;
    let frame = 0;
    let last = 0;
    const render = (now = 0) => {
      const elapsed = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const time = chapterTimeRef.current;
      const chapterSection = chapterRef.current;
      if (!chapterSection) return;
      const chapter = sampleRiverChapter(chapterScrollProgress(chapterSection));
      const progress = chapter.crocodilianProgress;
      const shot = sampleCrocodilian(progress);
      section.dataset.progress = (progress * 100).toFixed(1);
      section.dataset.crocBeat = shot.beat;
      section.dataset.crocShot = shot.jawShot ? "jaws" : "surface";
      section.dataset.crocReveal = shot.reveal.toFixed(3);
      section.dataset.crocSplash = shot.splash.toFixed(3);
      viewport.style.setProperty(
        "--croc-lift",
        `${((Math.max(0, shot.lift - (viewport.clientWidth <= 700 ? 65 : 0)) / 821) * 100).toFixed(3)}%`,
      );
      viewport.style.setProperty("--croc-eye-alpha", shot.eyeAlpha.toFixed(3));
      viewport.style.setProperty(
        "--croc-bridge-alpha",
        shot.bridgeAlpha.toFixed(3),
      );
      viewport.style.setProperty(
        "--croc-full-alpha",
        shot.fullAlpha.toFixed(3),
      );
      viewport.style.setProperty("--croc-splash", shot.splash.toFixed(3));
      viewport.style.setProperty(
        "--croc-camera-scale",
        (running ? shot.cameraScale : 1.05).toFixed(4),
      );
      viewport.style.setProperty(
        "--croc-camera-y",
        `${(running ? shot.cameraY : 0).toFixed(2)}px`,
      );
      const compact =
        viewport.clientWidth <= 700 || matchMedia("(pointer: coarse)").matches;
      const freezeCamera = section.hasAttribute("data-croc-freeze-camera");
      if (running && !freezeCamera) {
        const ease = Math.min(1, elapsed * 5);
        pointer.current.x +=
          (pointer.current.targetX - pointer.current.x) * ease;
        pointer.current.y +=
          (pointer.current.targetY - pointer.current.y) * ease;
      } else if (!running) pointer.current.x = pointer.current.y = 0;
      const idleX =
        running && !freezeCamera
          ? Math.sin(time * 0.31) * (compact ? 1.3 : 2.5)
          : 0;
      const idleY =
        running && !freezeCamera
          ? Math.sin(time * 0.23 + 1.2) * (compact ? 0.8 : 1.5)
          : 0;
      for (const layer of layers) {
        const value = sampleRiverLayer(layer.id, Math.min(1, progress * 1.4), {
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
      const wind = running
        ? Math.sin(time * 0.25) * 0.65 + Math.sin(time * 0.11 + 1.1) * 0.35
        : 0;
      viewport.style.setProperty(
        "--river-wind-left",
        `${(wind * 0.44 * (quality === "light" ? 0.55 : 1)).toFixed(3)}deg`,
      );
      viewport.style.setProperty(
        "--river-wind-right",
        `${(wind * 0.36 * (quality === "light" ? 0.55 : 1)).toFixed(3)}deg`,
      );
      viewport.style.setProperty(
        "--croc-haze-x",
        `${(running ? wind * 7 : 0).toFixed(2)}px`,
      );
      viewport.style.setProperty(
        "--croc-ray-opacity",
        `${(running ? 0.26 + Math.sin(time * 0.27) * 0.035 : 0.26).toFixed(3)}`,
      );
      viewport.style.setProperty(
        "--river-cloud-drift-x",
        `${(running ? Math.sin(time * 0.09) * 8 : 0).toFixed(2)}px`,
      );
      if (running && chapter.handoff > 0.001) {
        water.current?.draw({
          time,
          wind,
          farReveal: 0,
          nearReveal: 0,
          quality,
          crocodilian: {
            reveal: shot.reveal,
            eyeAlpha: shot.eyeAlpha,
            bridgeAlpha: shot.bridgeAlpha,
            fullAlpha: shot.fullAlpha,
            jawShot: shot.jawShot,
            splash: shot.splash,
            waterline: shot.waterline,
            rippleStrength: shot.rippleStrength,
          },
        });
      }
      if (
        previousProgress.current !== null &&
        previousProgress.current < 0.8 &&
        progress >= 0.8 &&
        running
      ) {
        burstTime.current = time;
        burstCount.current += 1;
        section.dataset.crocBurstCount = String(burstCount.current);
      }
      if (
        previousProgress.current !== null &&
        progress < 0.8 &&
        previousProgress.current >= 0.8
      )
        burstTime.current = null;
      previousProgress.current = progress;
      const burstAge =
        burstTime.current === null ? 100 : time - burstTime.current;
      droplets.current.forEach((drop, index) => {
        if (!drop) return;
        const count = quality === "light" ? 6 : 12;
        if (!running || index >= count || burstAge < 0 || burstAge > 1.45) {
          drop.style.opacity = "0";
          return;
        }
        const angle = (index / 12) * Math.PI * 1.6 - Math.PI * 0.8;
        const velocity = 75 + (index % 4) * 27;
        const x =
          space.clientWidth * 0.52 + Math.sin(angle) * velocity * burstAge;
        const y =
          space.clientHeight * 0.63 -
          Math.cos(angle) * velocity * burstAge -
          110 * burstAge +
          205 * burstAge * burstAge;
        drop.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(0.5 + (index % 4) * 0.22).toFixed(2)})`;
        drop.style.opacity = (
          Math.sin(Math.min(1, burstAge / 1.45) * Math.PI) * 0.76
        ).toFixed(3);
      });
      if (running) frame = requestAnimationFrame(render);
    };
    const onScroll = () => {
      if (!running) render();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = pointerTarget.getBoundingClientRect();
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
    pointerTarget.addEventListener("pointermove", onPointerMove);
    pointerTarget.addEventListener("pointerleave", onPointerLeave);
    const activeDroplets = droplets.current;
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      pointerTarget.removeEventListener("pointermove", onPointerMove);
      pointerTarget.removeEventListener("pointerleave", onPointerLeave);
      activeDroplets.forEach((drop) => {
        if (drop) drop.style.opacity = "0";
      });
    };
  }, [
    ref,
    chapterRef,
    chapterTimeRef,
    near,
    ready,
    inView,
    visible,
    motionEnabled,
    reduced,
    quality,
  ]);

  return (
    <div
      id="river-crocodilian"
      ref={ref}
      className={styles.scene}
      data-scene="04-crocodilian"
      data-ready={ready}
      data-croc-running={
        ready && near && inView && visible && motionEnabled && !reduced
      }
      data-croc-shot="surface"
      data-progress="0"
    >
      <div className={styles.viewport} data-croc-viewport>
        {near && (
          <div className={styles.world} data-croc-world>
            <div className={styles.riverGroup} data-croc-motion="world">
              <div className={styles.scroll}>
                <div className={styles.pointer}>
                  <div className={styles.idle} data-croc-space>
                    <SceneryCanvas
                      planes={riverPlanes}
                      moving={inView && visible && motionEnabled && !reduced}
                    />
                    <div className={styles.base} data-river-layer="base">
                      <div className={styles.baseFrame}>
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
                    </div>
                    <div
                      className={`${styles.baseFrame} ${styles.skyClouds}`}
                      data-clouds
                      aria-hidden="true"
                    >
                      <img src={mask("sky-clouds")} alt="" draggable="false" />
                    </div>
                    {(
                      ["mountainFar", "mountainMid", "mountainNear"] as const
                    ).map((id) => (
                      <div
                        key={id}
                        className={`${styles.mountain} ${styles[id]}`}
                        data-croc-motion={id}
                      >
                        <div className={styles.scroll}>
                          <div className={styles.pointer}>
                            <div className={styles.idle}>
                              <div
                                className={styles.baseFrame}
                                aria-hidden="true"
                              >
                                <img
                                  src={mask(
                                    id === "mountainFar"
                                      ? "mountain-far"
                                      : id === "mountainMid"
                                        ? "mountain-mid"
                                        : "mountain-near",
                                  )}
                                  alt=""
                                  draggable="false"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    <div className={styles.atmosphere} aria-hidden="true">
                      <img
                        className={styles.mistPlate}
                        src={approved("a02")}
                        alt=""
                      />
                      <div className={styles.sunRay} />
                    </div>
                    <div className={styles.surface} data-river-layer="near">
                      <div className={styles.surfaceFrame}>
                        <img
                          className={styles.surfaceImage}
                          src={approved("a03")}
                          alt=""
                          draggable="false"
                        />
                        <img
                          className={`${styles.surfaceImage} ${styles.registration}`}
                          src={mask("a03-alpha")}
                          alt=""
                          data-river-mask="a03-alpha"
                        />
                      </div>
                    </div>
                    <div className={styles.jaws} data-river-layer="far">
                      <div className={styles.jawsFrame}>
                        <img src={approved("a04")} alt="" draggable="false" />
                        <img
                          className={styles.registration}
                          src={mask("a04-alpha")}
                          alt=""
                          data-river-mask="a04-alpha"
                        />
                      </div>
                    </div>
                    <canvas
                      className={styles.waterCanvas}
                      data-river-water
                      aria-hidden="true"
                    />
                    <div
                      className={styles.foregroundRocks}
                      data-croc-motion="foregroundRocks"
                      aria-hidden="true"
                    >
                      <div className={styles.scroll}>
                        <div className={styles.pointer}>
                          <div className={styles.idle}>
                            <div className={styles.baseFrame}>
                              <img
                                src={mask("foreground-river-rocks")}
                                alt=""
                                draggable="false"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className={styles.droplets} aria-hidden="true">
                      {Array.from({ length: 12 }, (_, index) => (
                        <span
                          key={index}
                          ref={(node) => {
                            droplets.current[index] = node;
                          }}
                          className={styles.droplet}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <Canopy />
          </div>
        )}
      </div>
    </div>
  );
}
