import { useEffect, type RefObject } from "react";

const smooth = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

/** A separate transform so scroll, pointer and idle camera motion never overwrite one another. */
export function useIdleCamera(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
  running: boolean,
  scene: "dawn" | "forest",
) {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!enabled) {
      node.style.transform = "";
      node.dataset.idleFrame = "0";
      node.dataset.idleTime = "0";
      return;
    }
    if (!running) return;
    let frame = 0;
    let previous = 0;
    let elapsed = Number(node.dataset.idleTime || 0);
    let count = Number(node.dataset.idleFrame || 0);
    const tick = (now: number) => {
      if (previous) elapsed += Math.min(50, now - previous);
      previous = now;
      const t = elapsed / 1000;
      const mobile = window.innerWidth <= 700;
      const amplitude = mobile ? 0.45 : window.innerWidth <= 1024 ? 0.7 : 1;
      const drift = scene === "forest" ? 1 : 0.72;
      const progress =
        Number(node.closest("section")?.dataset.progress || 0) / 100;
      // The accepted mobile giant nearly fills the frame at its closest point.
      const clearance =
        mobile && scene === "dawn"
          ? 1 -
            smooth((progress - 0.55) / 0.15) *
              (1 - smooth((progress - 0.9) / 0.1))
          : 1;
      const x =
        clearance *
        amplitude *
        drift *
        (18 * Math.sin(t * 0.34) + 7 * Math.sin(t * 0.17));
      const y =
        clearance *
        amplitude *
        drift *
        (7 * Math.sin(t * 0.27 + 0.7) + 4 * Math.sin(t * 0.43));
      const baseScale = mobile
        ? 1.01 + 0.004 * Math.sin(t * 0.22 + 0.5)
        : 1.018 + 0.009 * Math.sin(t * 0.22 + 0.5);
      const scale = 1 + (baseScale - 1) * clearance;
      const translate =
        scene === "dawn"
          ? `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`
          : `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      node.style.transform = `${translate} scale(${scale.toFixed(4)})`;
      node.dataset.idleTime = String(elapsed);
      node.dataset.idleFrame = String(++count);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [enabled, running, scene, ref]);
}
