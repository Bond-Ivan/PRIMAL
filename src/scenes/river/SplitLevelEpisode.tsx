import { sceneArt } from "../mobileArt";
import { useEffect, useRef, useState, type RefObject } from "react";
import { usePreferences } from "../../features/preferences";
import { RIVER_ASSET_ROOT } from "./riverConfig";
import { splitFraming, splitWaterlineRatio } from "./splitComposition";
import {
  chapterScrollProgress,
  sampleRiverChapter,
} from "./riverChapterTimeline";
import {
  createSplitWaterRuntime,
  type SplitWaterRuntime,
} from "./splitWaterRuntime";
import { UnderwaterDepthEpisode } from "./UnderwaterDepthEpisode";
import styles from "./SplitLevel.module.scss";

const plate = (name: string) => sceneArt(`${RIVER_ASSET_ROOT}/s04-${name}.png`);
const depthPlate = (name: string) =>
  sceneArt(`${RIVER_ASSET_ROOT}/underwater-depth/${name}`);

const fish = ["a05", "a06", "a07", "a08", "a09"] as const;

export function SplitLevelEpisode({
  chapterRef,
  chapterTimeRef,
  near,
  inspection,
}: {
  chapterRef: RefObject<HTMLElement | null>;
  chapterTimeRef: RefObject<number>;
  near: boolean;
  inspection: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const water = useRef<SplitWaterRuntime>(null);
  const pointer = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const [ready, setReady] = useState(false);
  const [effectsReady, setEffectsReady] = useState(false);
  const [deepActive, setDeepActive] = useState(false);
  const deepActiveRef = useRef(false);
  const [visible, setVisible] = useState(!document.hidden);
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const { motionEnabled, quality } = usePreferences();

  useEffect(() => {
    const onVisibility = () => setVisible(!document.hidden);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => setReduced(media.matches);
    document.addEventListener("visibilitychange", onVisibility);
    media.addEventListener("change", onMotion);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      media.removeEventListener("change", onMotion);
    };
  }, []);

  useEffect(() => {
    if (!near || ready) return;
    let cancelled = false;
    void Promise.all(
      [
        plate("split-fishless"),
        ...fish.map(plate),
        ...[
          "clean-water-base.png",
          "far.webp",
          "mid.webp",
          "left.webp",
          "right.webp",
          "front-pebbles.png",
          ...Array.from({ length: 5 }, (_, index) => `fish${index + 1}.webp`),
        ].map(depthPlate),
      ].map((src) => {
        const image = new Image();
        image.src = src;
        return image.decode();
      }),
    )
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .catch(() => {
        if (!cancelled) setReady(false);
      });
    return () => {
      cancelled = true;
    };
  }, [near, ready]);

  useEffect(() => {
    if (!near) {
      setEffectsReady(false);
      return;
    }
    const canvas =
      ref.current?.querySelector<HTMLCanvasElement>("[data-split-water]");
    if (!canvas) return;
    let cancelled = false;
    void createSplitWaterRuntime(canvas)
      .then((runtime) => {
        if (cancelled) runtime?.dispose();
        else {
          water.current = runtime;
          setEffectsReady(Boolean(runtime));
        }
      })
      .catch(() => setEffectsReady(false));
    return () => {
      cancelled = true;
      water.current?.dispose();
      water.current = null;
    };
  }, [near]);

  useEffect(() => {
    const scene = ref.current;
    const chapter = chapterRef.current;
    if (!scene || !chapter || !near) return;
    const split = scene.querySelector<HTMLElement>("[data-split-image]");
    const deep = scene.querySelector<HTMLElement>("[data-deep-image]");
    if (!split || !deep) return;
    const viewport = chapter.querySelector<HTMLElement>(
      "[data-river-viewport]",
    );
    if (!viewport) return;
    const running = motionEnabled && !reduced && visible;
    let frame = 0;
    let last = 0;
    const render = (now = 0) => {
      const elapsed = last
        ? Math.max(0, Math.min(0.05, (now - last) / 1000))
        : 0;
      last = now;
      const sampled = sampleRiverChapter(chapterScrollProgress(chapter));
      const blendProgress = Math.max(
        0,
        Math.min(1, (sampled.progress - 0.875) / 0.04),
      );
      const deepBlend = ready
        ? blendProgress * blendProgress * (3 - 2 * blendProgress)
        : 0;
      const deepActive = blendProgress > 0;
      if (deepActive !== deepActiveRef.current) {
        deepActiveRef.current = deepActive;
        setDeepActive(deepActive);
      }
      const freezeCamera =
        inspection || scene.hasAttribute("data-split-freeze-camera");
      if (running && !freezeCamera) {
        const ease = Math.min(1, elapsed * 5);
        pointer.current.x +=
          (pointer.current.targetX - pointer.current.x) * ease;
        pointer.current.y +=
          (pointer.current.targetY - pointer.current.y) * ease;
      } else if (!running) {
        pointer.current.x = 0;
        pointer.current.y = 0;
      }
      const compact = viewport.clientWidth <= 700;
      const time = chapterTimeRef.current;
      const idleX = running && !freezeCamera ? Math.sin(time * 0.27) * 2.8 : 0;
      const idleY = running && !freezeCamera ? Math.sin(time * 0.19) * 1.9 : 0;
      const splitX = pointer.current.x * (compact ? 0 : 14) + idleX;
      const splitY = pointer.current.y * (compact ? 0 : 7) + idleY;
      const deepX = pointer.current.x * (compact ? 0 : 23) + idleX * 1.6;
      const deepY = pointer.current.y * (compact ? 0 : 10) + idleY * 1.4;
      const framing = splitFraming(
        viewport.clientWidth,
        viewport.clientHeight,
        sampled.splitProgress,
        water.current?.centerBoundary,
      );
      scene.style.setProperty("--split-image-x", `${splitX.toFixed(2)}px`);
      scene.style.setProperty(
        "--split-image-y",
        `${(framing.offsetY + splitY).toFixed(2)}px`,
      );
      scene.style.setProperty("--split-image-scale", framing.scale.toFixed(4));
      scene.style.setProperty("--deep-image-x", `${deepX.toFixed(2)}px`);
      scene.style.setProperty("--deep-image-y", `${deepY.toFixed(2)}px`);
      const rockDepth = Math.max(0, Math.min(1, sampled.splitProgress));
      scene.style.setProperty(
        "--split-rock-far-x",
        `${(pointer.current.x * (compact ? 0 : 1.5) + rockDepth * 1.5).toFixed(2)}px`,
      );
      scene.style.setProperty(
        "--split-rock-mid-x",
        `${(pointer.current.x * (compact ? 0 : 3) + rockDepth * 3).toFixed(2)}px`,
      );
      scene.style.setProperty(
        "--split-rock-near-x",
        `${(pointer.current.x * (compact ? 0 : 4.5) + rockDepth * 4.5).toFixed(2)}px`,
      );
      scene.style.setProperty(
        "--split-rock-opacity",
        (1 - deepBlend).toFixed(4),
      );
      scene.style.setProperty(
        "--fish-surface-y",
        `${deepBlend >= 1 ? 0 : (framing.waterline / Math.max(1, viewport.clientHeight)) * 100}%`,
      );
      scene.style.setProperty(
        "--fish-opacity",
        (
          Math.max(0, Math.min(1, (sampled.progress - 0.715) / 0.045)) *
          (1 - deepBlend)
        ).toFixed(3),
      );
      scene.dataset.splitMotion = String(running && !freezeCamera);
      split.style.opacity = deepBlend >= 1 ? "" : (1 - deepBlend).toFixed(4);
      deep.style.opacity = deepBlend >= 1 ? "" : deepBlend.toFixed(4);
      scene.style.setProperty(
        "--split-reveal-top",
        `${(105 - sampled.splitHandoff * 110).toFixed(2)}%`,
      );
      scene.dataset.splitShot = deepBlend >= 1 ? "beneath" : "between";
      scene.dataset.splitFullyRevealed = String(sampled.splitHandoff >= 1);
      scene.dataset.splitBlend = deepBlend.toFixed(4);
      scene.dataset.splitProgress = (sampled.splitProgress * 100).toFixed(1);
      scene.dataset.splitWaterlineTarget =
        deepBlend >= 1
          ? "0.000"
          : splitWaterlineRatio(sampled.splitProgress).toFixed(3);
      scene.style.setProperty(
        "--split-effects-opacity",
        effectsReady && sampled.splitHandoff > 0.001
          ? (0.75 * (1 - deepBlend)).toFixed(4)
          : "0",
      );
      if (effectsReady && sampled.splitHandoff > 0.001 && deepBlend < 1) {
        water.current?.draw({
          time,
          quality,
          motion: running,
          scale: deepActive ? 1.42 : framing.scale,
          offsetY: deepActive ? deepY : framing.offsetY + splitY,
          aboveY: deepActive ? deepY : framing.offsetY + splitY,
          aboveX: deepActive ? deepX : splitX,
          underX: deepActive ? deepX : splitX,
          pointerX: pointer.current.x,
          pointerY: pointer.current.y,
          depth: deepActive ? 1 : 0.5 + sampled.descentProgress * 0.25,
        });
      }
      if (running && sampled.splitHandoff > 0.001)
        frame = requestAnimationFrame(render);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      render(performance.now());
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = viewport.getBoundingClientRect();
      pointer.current.targetX =
        ((event.clientX - box.left) / box.width) * 2 - 1;
      pointer.current.targetY =
        ((event.clientY - box.top) / box.height) * 2 - 1;
    };
    const onLeave = () => {
      pointer.current.targetX = pointer.current.targetY = 0;
    };
    render(performance.now());
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    viewport.addEventListener("pointermove", onMove);
    viewport.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      viewport.removeEventListener("pointermove", onMove);
      viewport.removeEventListener("pointerleave", onLeave);
    };
  }, [
    chapterRef,
    chapterTimeRef,
    near,
    effectsReady,
    visible,
    reduced,
    motionEnabled,
    quality,
    inspection,
    ready,
  ]);

  return (
    <div
      ref={ref}
      className={styles.scene}
      data-split-level
      data-split-render={ready ? "ready" : "fallback"}
      data-split-effects={effectsReady ? "ready" : "off"}
    >
      <div className={styles.world} data-split-world>
        <img
          className={styles.splitImage}
          data-split-image
          src={plate("split-fishless")}
          alt=""
          draggable="false"
          decoding="async"
        />
        <div className={styles.deepScene} data-deep-image>
          <img
            className={styles.depthFallback}
            src={depthPlate("clean-water-base.png")}
            alt=""
            draggable="false"
            decoding="async"
          />
          <UnderwaterDepthEpisode
            chapterRef={chapterRef}
            active={deepActive}
            near={near}
            motionEnabled={motionEnabled}
            reduced={reduced}
            visible={visible}
            quality={quality}
          />
        </div>
        <div className={styles.rockPlanes} aria-hidden="true" data-split-rocks>
          <img
            className={`${styles.rockArt} ${styles.rocksFar}`}
            src={plate("split-fishless")}
            alt=""
            draggable="false"
          />
          <img
            className={`${styles.rockArt} ${styles.rocksMid}`}
            src={plate("split-fishless")}
            alt=""
            draggable="false"
          />
          <img
            className={`${styles.rockArt} ${styles.rocksNear}`}
            src={plate("split-fishless")}
            alt=""
            draggable="false"
          />
        </div>
        <div className={styles.fishClip} aria-hidden="true" data-fish-school>
          <div className={styles.fishField}>
            {fish.map((id, index) => (
              <img
                key={id}
                className={`${styles.fish} ${styles[`fish${index + 1}`]}`}
                src={plate(id)}
                alt=""
                draggable="false"
                decoding="async"
                data-fish-id={id}
              />
            ))}
          </div>
        </div>
        <canvas
          className={styles.effects}
          data-split-water
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
