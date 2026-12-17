import { sceneArt } from "../mobileArt";
import { useEffect, useRef, type RefObject } from "react";
import { chapterScrollProgress } from "./riverChapterTimeline";
import { createUnderwaterDepthRuntime } from "./underwaterDepthRuntime";
import { SceneryCanvas } from "../SceneryCanvas";
import styles from "./UnderwaterDepth.module.scss";

const foreground = [
  ['[data-depth-layer="left"]'],
  ['[data-depth-layer="right"]'],
  ['[data-depth-layer="stones"]', "source-over", "bottom"],
] as const;

const root = "/assets-optimized/scene-04/underwater-depth";
const art = (name: string) => sceneArt(`${root}/${name}`);

type Props = {
  chapterRef: RefObject<HTMLElement | null>;
  active: boolean;
  near: boolean;
  motionEnabled: boolean;
  reduced: boolean;
  visible: boolean;
  quality: "full" | "light";
};

export function UnderwaterDepthEpisode({
  chapterRef,
  active,
  near,
  motionEnabled,
  reduced,
  visible,
  quality,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = ref.current;
    const viewport = stage?.closest<HTMLElement>("[data-river-viewport]");
    if (!stage || !viewport || !active || !near) return;
    let cancelled = false;
    let frame = 0;
    let last = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let depth = 0;
    let runtime: ReturnType<typeof createUnderwaterDepthRuntime> | null = null;
    const layers = Object.fromEntries(
      [...stage.querySelectorAll<HTMLElement>("[data-depth-layer]")].map(
        (element) => [element.dataset.depthLayer!, element],
      ),
    );
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = viewport.getBoundingClientRect();
      targetX = Math.max(
        -1,
        Math.min(1, ((event.clientX - box.left) / box.width) * 2 - 1),
      );
      targetY = Math.max(
        -1,
        Math.min(1, ((event.clientY - box.top) / box.height) * 2 - 1),
      );
    };
    const leave = () => {
      targetX = 0;
      targetY = 0;
    };
    const transform = (id: string, x: number, y: number, scale: number) => {
      if (layers[id])
        layers[id].style.transform =
          `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    };
    const render = (now: number) => {
      if (cancelled) return;
      frame = requestAnimationFrame(render);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000 || 0.016));
      last = now;
      const moving = motionEnabled && !reduced && visible;
      const ease = 1 - Math.exp(-5.4 * dt);
      const time = now / 1000;
      const idleX = moving ? Math.sin(time * 0.23) * 0.16 : 0;
      const idleY = moving ? Math.sin(time * 0.17) * 0.09 : 0;
      pointerX += ((moving ? targetX + idleX : 0) - pointerX) * ease;
      pointerY += ((moving ? targetY + idleY : 0) - pointerY) * ease;
      const chapter = chapterRef.current;
      const progress = chapter ? chapterScrollProgress(chapter) : 0.9;
      const targetDepth = Math.max(0, Math.min(1, (progress - 0.895) / 0.105));
      depth += (targetDepth - depth) * ease;
      const motion = moving ? 1 : 0;
      const widthScale = stage.clientWidth / 1400;
      transform(
        "base",
        -pointerX * 5.4 * widthScale * motion,
        -pointerY * 2.8 * widthScale * motion,
        1.025 + depth * 0.07,
      );
      transform(
        "water",
        -pointerX * 5.4 * widthScale * motion,
        -pointerY * 2.8 * widthScale * motion,
        1.025 + depth * 0.07,
      );
      transform(
        "deep",
        -pointerX * 7 * widthScale * motion,
        -pointerY * 2 * widthScale * motion,
        1.02 + depth * 0.07,
      );
      transform(
        "far",
        -pointerX * 11 * widthScale * motion,
        -pointerY * 3 * widthScale * motion,
        1.018 + depth * 0.075,
      );
      transform(
        "mid",
        -pointerX * 20 * widthScale * motion,
        -pointerY * 5 * widthScale * motion,
        1.018 + depth * 0.085,
      );
      transform(
        "rays",
        (-pointerX * 8 + Math.sin(time * 0.27) * 2) * widthScale * motion,
        -pointerY * 3 * widthScale * motion,
        1.025 + depth * 0.035,
      );
      transform(
        "haze",
        -pointerX * 10 * widthScale * motion,
        -pointerY * 3 * widthScale * motion,
        1.025 + depth * 0.045,
      );
      transform(
        "left",
        -pointerX * 32 * widthScale * motion,
        -pointerY * 6 * widthScale * motion,
        1.015 + depth * 0.09,
      );
      transform(
        "right",
        -pointerX * 37 * widthScale * motion,
        -pointerY * 6 * widthScale * motion,
        1.015 + depth * 0.1,
      );
      transform(
        "stones",
        -pointerX * 43 * widthScale * motion,
        -pointerY * 8 * widthScale * motion,
        1.025 + depth * 0.12,
      );
      if (
        runtime &&
        (!moving || now - runtime.lastDraw >= (quality === "light" ? 50 : 33))
      ) {
        runtime.draw(time, motion, pointerX, pointerY, depth, quality);
        runtime.lastDraw = now;
      }
    };
    const images = [
      ...Array.from({ length: 5 }, (_, index) => `fish${index + 1}.webp`),
    ];
    void Promise.all(
      images.map(async (name) => {
        const image = new Image();
        image.src = art(name);
        await image.decode();
        return [name, image] as const;
      }),
    )
      .then((loaded) => {
        if (cancelled) return;
        runtime = createUnderwaterDepthRuntime(
          stage,
          Object.fromEntries(loaded),
        );
        stage.dataset.depthReady = "true";
      })
      .catch(() => {
        stage.dataset.depthReady = "partial";
      });
    viewport.addEventListener("pointermove", move);
    viewport.addEventListener("pointerleave", leave);
    frame = requestAnimationFrame(render);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      viewport.removeEventListener("pointermove", move);
      viewport.removeEventListener("pointerleave", leave);
    };
  }, [chapterRef, active, near, motionEnabled, reduced, visible, quality]);

  return (
    <div
      className={styles.stage}
      ref={ref}
      data-underwater-depth
      data-depth-ready="loading"
      data-depth-motion={active && near && motionEnabled && !reduced && visible}
      aria-hidden="true"
    >
      <div className={styles.composition}>
        <img
          className={`${styles.fill} ${styles.base}`}
          data-depth-layer="base"
          src={art("clean-water-base.png")}
          alt=""
          draggable="false"
        />
        <img
          className={`${styles.fill} ${styles.water}`}
          data-depth-layer="water"
          src={art("clean-water-base.png")}
          alt=""
          draggable="false"
        />
        <div
          className={`${styles.fill} ${styles.deep}`}
          data-depth-layer="deep"
        />
        <img
          className={`${styles.fill} ${styles.far}`}
          data-depth-layer="far"
          src={art("far.webp")}
          alt=""
          draggable="false"
        />
        <img
          className={`${styles.fill} ${styles.mid}`}
          data-depth-layer="mid"
          src={art("mid.webp")}
          alt=""
          draggable="false"
        />
        <div
          className={`${styles.fill} ${styles.rays}`}
          data-depth-layer="rays"
        />
        <div
          className={`${styles.fill} ${styles.haze}`}
          data-depth-layer="haze"
        />
        <canvas className={styles.fish} data-depth-fish />
        <span className={styles.fishAnchor} data-depth-fish-anchor />
        <canvas className={styles.particles} data-depth-particles />
        <img
          className={styles.left}
          data-depth-layer="left"
          src={art("left.webp")}
          alt=""
          draggable="false"
        />
        <img
          className={styles.right}
          data-depth-layer="right"
          src={art("right.webp")}
          alt=""
          draggable="false"
        />
        <img
          className={`${styles.fill} ${styles.stones}`}
          data-depth-layer="stones"
          src={art("front-pebbles.png")}
          alt=""
          draggable="false"
        />
        {active && near && (
          <SceneryCanvas planes={foreground} moving={visible} zIndex={11} />
        )}
        <div className={styles.vignette} />
      </div>
    </div>
  );
}
