import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { chapterCount, getSceneBackground, scenes } from "../config/scenes";
import { useNearViewport } from "../hooks/useNearViewport";
import { useScrollState } from "../animations/ScrollRuntime";
import type { SceneConfig, SceneId, SceneLayerConfig } from "../types/scene";
import styles from "./ScenePrimitives.module.scss";

export function ParallaxLayer({
  layer,
  pointerX = 0,
  pointerY = 0,
  children,
}: {
  layer: SceneLayerConfig;
  pointerX?: number;
  pointerY?: number;
  children: ReactNode;
}) {
  const { reducedMotion } = useScrollState();
  const x = reducedMotion ? 0 : pointerX * layer.motion.pointerX;
  const y = reducedMotion ? 0 : pointerY * layer.motion.pointerY;
  const style = {
    "--pointer-x": `${x}px`,
    "--pointer-y": `${y}px`,
    "--depth": layer.motion.cameraZ,
    zIndex: layer.order,
  } as CSSProperties;
  return (
    <div className={styles.parallaxScroll} style={style}>
      <div className={styles.parallaxPointer}>{children}</div>
    </div>
  );
}

export function SceneTitle({ scene }: { scene: SceneConfig }) {
  return (
    <div className={styles.titleBlock}>
      <p className={styles.eyebrow}>
        Chapter {String(scene.id).padStart(2, "0")} / {scene.era}
      </p>
      <h2>{scene.title}</h2>
      <p className={styles.description}>{scene.description}</p>
    </div>
  );
}

export function SceneProgress() {
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const update = () => {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - innerHeight,
      );
      if (!bar.current) return;
      const progress = Math.min(1, Math.max(0, scrollY / max));
      bar.current.style.transform = `scaleX(${progress})`;
      const meter = bar.current.parentElement;
      const percent = String(Math.round(progress * 100));
      if (meter && meter.getAttribute("aria-valuenow") !== percent)
        meter.setAttribute("aria-valuenow", percent);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div
      className={styles.progress}
      role="progressbar"
      aria-label="Expedition progress"
    >
      <span ref={bar} />
    </div>
  );
}

export function useActiveSceneId(): SceneId {
  return useScrollState().activeId;
}

export function ChapterNavigation() {
  const activeId = useActiveSceneId();
  return (
    <nav className={styles.chapterNav} aria-label="Chapters">
      {scenes.map((scene) => (
        <a
          key={scene.id}
          href={`#${scene.slug}`}
          title={scene.title}
          aria-label={`${String(scene.id).padStart(2, "0")} · ${scene.title}`}
          aria-current={activeId === scene.id ? "location" : undefined}
        >
          {String(scene.id).padStart(2, "0")}
        </a>
      ))}
    </nav>
  );
}

export function SceneContainer({ scene }: { scene: SceneConfig }) {
  const { ref, near } = useNearViewport<HTMLElement>(scene.id === 1);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const background = scene.layers.find((layer) => layer.plane === "background");
  return (
    <section
      id={scene.slug}
      ref={ref}
      className={styles.scene}
      aria-labelledby={`${scene.slug}-title`}
      onPointerMove={(event) => {
        if (event.pointerType === "mouse") {
          const box = event.currentTarget.getBoundingClientRect();
          setPointer({
            x: ((event.clientX - box.left) / box.width) * 2 - 1,
            y: ((event.clientY - box.top) / box.height) * 2 - 1,
          });
        }
      }}
      onPointerLeave={() => setPointer({ x: 0, y: 0 })}
    >
      {near && background && (
        <ParallaxLayer
          layer={background}
          pointerX={pointer.x}
          pointerY={pointer.y}
        >
          <img
            className={styles.background}
            src={getSceneBackground(scene)}
            alt=""
            loading={scene.id === 1 ? "eager" : "lazy"}
            fetchPriority={scene.id === 1 ? "high" : "auto"}
          />
        </ParallaxLayer>
      )}
      <div className={styles.shade} />
      <div className={styles.content}>
        <span className={styles.kicker}>PRIMAL / Expedition</span>
        <div id={`${scene.slug}-title`}>
          <SceneTitle scene={scene} />
        </div>
        <p className={styles.stageNote}>Scene composition in development</p>
      </div>
      <span className={styles.counter} data-chapter-indicator>
        {String(scene.id).padStart(2, "0")} /{" "}
        {String(chapterCount).padStart(2, "0")}
      </span>
    </section>
  );
}
