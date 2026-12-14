import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollState {
  scrollY: number;
  progress: number;
  reducedMotion: boolean;
}
const ScrollContext = createContext<ScrollState>({
  scrollY: 0,
  progress: 0,
  reducedMotion: false,
});
const ScrollControllerContext = createContext<
  (top: number, immediate?: boolean) => void
>(() => undefined);
const ScrollPauseContext = createContext<
  (paused: boolean, restoreY?: number) => void
>(() => undefined);

export function ScrollRuntime({
  children,
  motionEnabled,
}: {
  children: ReactNode;
  motionEnabled: boolean;
}) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const scrollTo = useCallback(
    (top: number, immediate = false) => {
      if (lenisRef.current) {
        // A lazy route can replace the short loading view with six chapters.
        // Refresh the scroll limit before resolving a direct chapter hash.
        lenisRef.current.resize();
        lenisRef.current.scrollTo(
          top,
          immediate ? { immediate: true, force: true } : { duration: 1.45 },
        );
      } else
        window.scrollTo({
          top,
          behavior: immediate || reducedMotion ? "instant" : "smooth",
        });
    },
    [reducedMotion],
  );
  const setScrollPaused = useCallback((paused: boolean, restoreY?: number) => {
    const lenis = lenisRef.current;
    if (paused) {
      lenis?.stop();
      return;
    }
    if (typeof restoreY === "number") {
      if (lenis) {
        // A route can replace a short document with six pinned chapters.
        // Recalculate the limit before asking Lenis to restore the new position.
        lenis.resize();
        lenis.scrollTo(restoreY, { immediate: true, force: true });
      } else if (Math.abs(window.scrollY - restoreY) > 1) {
        const oldBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = "auto";
        window.scrollTo(0, restoreY);
        document.documentElement.style.scrollBehavior = oldBehavior;
      }
    }
    lenis?.start();
    ScrollTrigger.update();
  }, []);
  const [scroll, setScroll] = useState<ScrollState>({
    scrollY: 0,
    progress: 0,
    reducedMotion: false,
  });

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const motionAllowed = motionEnabled && !reducedMotion;
    const smoothEnabled =
      motionAllowed && !window.matchMedia("(pointer: coarse)").matches;
    const lenis = smoothEnabled
      ? new Lenis({ duration: 1.15, smoothWheel: true })
      : null;
    lenisRef.current = lenis;
    const update = (y: number) => {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      setScroll({
        scrollY: y,
        progress: Math.min(1, Math.max(0, y / max)),
        reducedMotion: !motionAllowed,
      });
      ScrollTrigger.update();
    };
    const nativeUpdate = () => update(window.scrollY);
    if (lenis) {
      lenis.on("scroll", ({ scroll: y }: { scroll: number }) => update(y));
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      nativeUpdate();
      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
        ScrollTrigger.getAll().forEach((t) => t.kill());
      };
    }
    window.addEventListener("scroll", nativeUpdate, { passive: true });
    nativeUpdate();
    return () => {
      window.removeEventListener("scroll", nativeUpdate);
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [motionEnabled, reducedMotion, scrollTo]);

  return (
    <ScrollControllerContext.Provider value={scrollTo}>
      <ScrollPauseContext.Provider value={setScrollPaused}>
        <ScrollContext.Provider value={scroll}>
          {children}
        </ScrollContext.Provider>
      </ScrollPauseContext.Provider>
    </ScrollControllerContext.Provider>
  );
}

export function useScrollState() {
  return useContext(ScrollContext);
}

export function useScrollController() {
  return useContext(ScrollControllerContext);
}

export function useScrollPause() {
  return useContext(ScrollPauseContext);
}
