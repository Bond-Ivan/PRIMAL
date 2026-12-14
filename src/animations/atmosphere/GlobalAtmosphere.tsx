import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { usePreferences } from "../../features/preferences";
import { useActiveSceneId } from "../../scenes/ScenePrimitives";
import {
  activeCounts,
  atmospherePresets,
  atmosphereVisibility,
  leafAssets,
  resolveAtmosphere,
  type LeafPlane,
} from "./config";
import {
  advanceLeaf,
  createLeafSpecs,
  leafImageWidth,
  updateLeafPose,
  type LeafPose,
} from "./motion";
import styles from "./GlobalAtmosphere.module.scss";

const planeIndex: Record<LeafPlane, number> = {
  far: 0,
  middle: 1,
  foreground: 2,
};
const initialPose = (): LeafPose => ({
  x: 0,
  y: 0,
  angle: 0,
  scaleX: 1,
  scaleY: 1,
  opacity: 0,
});
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** One small, persistent pool of DOM images; scene changes alter density, not the flight clock. */
export function GlobalAtmosphere() {
  const { pathname } = useLocation();
  const chapterId = useActiveSceneId();
  const preset = resolveAtmosphere(pathname, chapterId);
  const { motionEnabled, quality } = usePreferences();
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [activated, setActivated] = useState(preset !== "none");
  const rootRef = useRef<HTMLDivElement>(null);
  const leavesRef = useRef<(HTMLImageElement | null)[]>([]);
  const specsRef = useRef<ReturnType<typeof createLeafSpecs> | null>(null);
  if (!specsRef.current) specsRef.current = createLeafSpecs();
  const posesRef = useRef(specsRef.current.map(initialPose));
  const levelsRef = useRef(new Float32Array(specsRef.current.length));
  const contextOpacityRef = useRef(0);
  const elapsedRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollShiftRef = useRef(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (preset !== "none") setActivated(true);
  }, [preset]);

  const enabled = motionEnabled && quality === "full" && !reduced;
  useEffect(() => {
    if (!enabled || !activated) return;
    const root = rootRef.current;
    if (!root) return;
    const specs = specsRef.current!;
    const poses = posesRef.current;
    const levels = levelsRef.current;
    const settings = atmospherePresets[preset];
    let counts = activeCounts(preset, window.innerWidth);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let frame = 0;
    let previousTime = 0;
    let previousScroll = window.scrollY;
    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let modalOpen = false;
    const coarsePointer = window.matchMedia("(pointer: coarse)");
    const forestScene =
      preset === "forest"
        ? document.querySelector<HTMLElement>('[data-scene="02"]')
        : null;
    const riverScene =
      preset === "river"
        ? document.querySelector<HTMLElement>('[data-scene="04"]')
        : null;
    let disposed = false;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      counts = activeCounts(preset, width);
      const sizeFactor = width <= 700 ? 0.65 : width <= 1100 ? 0.82 : 1;
      for (let i = 0; i < specs.length; i++) {
        const node = leavesRef.current[i];
        if (node)
          node.style.width = `${leafImageWidth(specs[i], sizeFactor).toFixed(1)}px`;
      }
      root.dataset.activeCount = String(counts[0] + counts[1] + counts[2]);
    };

    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
      root.dataset.running = "false";
    };

    const tick = (now: number) => {
      if (disposed || document.hidden || modalOpen) {
        stop();
        return;
      }
      const dt = previousTime ? Math.min(0.05, (now - previousTime) / 1000) : 0;
      previousTime = now;
      elapsedRef.current += dt;
      const elapsed = elapsedRef.current;
      const scrollY = window.scrollY;
      const scrollDelta = clamp(scrollY - previousScroll, -100, 100);
      previousScroll = scrollY;
      scrollShiftRef.current = clamp(
        scrollShiftRef.current * Math.exp(-dt * 3.6) - scrollDelta * 0.16,
        -32,
        32,
      );
      const coarse = width <= 700 || coarsePointer.matches;
      const pointer = pointerRef.current;
      const ease = 1 - Math.exp(-dt * 3.2);
      pointer.x += ((coarse ? 0 : pointerTargetX) - pointer.x) * ease;
      pointer.y += ((coarse ? 0 : pointerTargetY) - pointer.y) * ease;

      const forestPhase = Number(forestScene?.dataset.phaseIndex ?? 0);
      const riverProgress = Number(riverScene?.dataset.progress ?? 0) / 100;
      const visibility = atmosphereVisibility(
        preset,
        scrollY,
        height,
        forestPhase,
        riverProgress,
      );
      const wind =
        settings.wind *
        (0.6 * Math.sin(elapsed * 0.28) + 0.4 * Math.sin(elapsed * 0.12 + 1.7));
      contextOpacityRef.current +=
        (settings.opacity - contextOpacityRef.current) *
        (1 - Math.exp(-dt * 2.5));
      let visibleLevels = 0;
      for (let i = 0; i < specs.length; i++) {
        const spec = specs[i];
        const node = leavesRef.current[i];
        if (!node) continue;
        const active = spec.slot < counts[planeIndex[spec.plane]] ? 1 : 0;
        const target = active * visibility;
        levels[i] += (target - levels[i]) * (1 - Math.exp(-dt * 2.5));
        visibleLevels += levels[i];
        advanceLeaf(spec, dt);
        const pose = updateLeafPose(
          spec,
          width,
          height,
          elapsed,
          wind,
          pointer.x,
          pointer.y,
          scrollShiftRef.current,
          poses[i],
        );
        node.style.transform = `translate3d(${pose.x.toFixed(1)}px, ${pose.y.toFixed(1)}px, 0) rotate(${pose.angle.toFixed(1)}deg) scale(${pose.scaleX.toFixed(3)}, ${pose.scaleY.toFixed(3)})`;
        node.style.opacity = String(
          (pose.opacity * levels[i] * contextOpacityRef.current).toFixed(3),
        );
      }
      if (visibleLevels < 0.01 && visibility === 0) {
        root.dataset.dormant = "true";
        stop();
      } else {
        root.dataset.dormant = "false";
        frame = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (disposed || frame || document.hidden || modalOpen) return;
      root.dataset.dormant = "false";
      root.dataset.running = "true";
      previousScroll = window.scrollY;
      frame = requestAnimationFrame(tick);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerTargetX = clamp((event.clientX / width - 0.5) * 2, -1, 1);
      pointerTargetY = clamp((event.clientY / height - 0.5) * 2, -1, 1);
    };
    const resetPointer = () => {
      pointerTargetX = 0;
      pointerTargetY = 0;
    };
    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) resetPointer();
    };
    const syncModal = () => {
      const next = Boolean(document.querySelector('[role="dialog"]'));
      if (next === modalOpen) return;
      modalOpen = next;
      root.dataset.suspended = String(next);
      if (next) stop();
      else wake();
    };
    const observer = new MutationObserver(syncModal);
    observer.observe(document.body, { childList: true, subtree: true });
    resize();
    syncModal();
    wake();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerout", onPointerOut, { passive: true });
    document.addEventListener("visibilitychange", wake);
    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [activated, enabled, preset]);

  if (!enabled || !activated) return null;
  return (
    <div
      ref={rootRef}
      className={styles.root}
      data-flying-leaves
      data-atmosphere-preset={preset}
      data-active-count={activeCounts(preset, window.innerWidth).reduce(
        (a, b) => a + b,
        0,
      )}
      data-running="false"
      data-dormant="false"
      data-suspended="false"
      aria-hidden="true"
    >
      {specsRef.current.map((spec, index) => (
        <img
          key={spec.id}
          ref={(node) => {
            leavesRef.current[index] = node;
          }}
          className={`${styles.leaf} ${styles[spec.plane]}`}
          data-leaf-id={spec.id}
          data-leaf-plane={spec.plane}
          src={leafAssets[spec.asset]}
          alt=""
          draggable="false"
          decoding="async"
          style={{
            width: leafImageWidth(spec, window.innerWidth <= 700 ? 0.65 : 1),
            opacity: 0,
          }}
        />
      ))}
    </div>
  );
}
