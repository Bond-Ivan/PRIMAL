import { useEffect, useRef, useState } from "react";

export function useNearViewport<T extends HTMLElement>(eager = false) {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(eager);

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      setNear(true);
      return;
    }

    // IntersectionObserver can deliver an older offscreen entry after a
    // resize or a fast scroll. Read the current geometry before unmounting
    // heavy scene layers, and keep it current while the user scrolls.
    const inRange = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return eager;
      const margin = window.innerHeight;
      return rect.bottom >= -margin - 1 && rect.top <= margin * 2 + 1;
    };
    let lastNear = eager;
    let exitTimer: ReturnType<typeof setTimeout> | null = null;
    const measure = () => {
      if (inRange()) {
        if (exitTimer !== null) clearTimeout(exitTimer);
        exitTimer = null;
        if (!lastNear) {
          lastNear = true;
          setNear(true);
        }
      } else if (lastNear && exitTimer === null) {
        // A resize may briefly put the section outside the new viewport
        // before the browser restores its scroll position. Keep its images
        // and water runtime mounted through that transient geometry.
        exitTimer = setTimeout(() => {
          exitTimer = null;
          if (!inRange()) {
            lastNear = false;
            setNear(false);
          }
        }, 400);
      }
    };
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };
    // On touch, crossing the preload boundary is enough. A percentage
    // rootMargin is relative to width, so specify a viewport height in px.
    const observeTouch =
      "IntersectionObserver" in window &&
      matchMedia("(pointer: coarse)").matches;
    let observer: IntersectionObserver | undefined;
    const resize = () => {
      if (observeTouch) {
        observer?.disconnect();
        observer = new IntersectionObserver(schedule, {
          rootMargin: `${innerHeight}px 0px`,
        });
        observer.observe(node);
      }
      schedule();
    };
    if (!observeTouch)
      window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    resize();
    measure();
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
      if (exitTimer !== null) clearTimeout(exitTimer);
    };
  }, [eager]);

  return { ref, near };
}
