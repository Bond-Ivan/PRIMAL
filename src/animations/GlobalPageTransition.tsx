import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { sceneArt } from "../scenes/mobileArt";
import { speciesBySlug } from "../archive/species";
import { exhibitArt } from "../archive/exhibits";
import { useScrollPause } from "./ScrollRuntime";
import styles from "./GlobalPageTransition.module.scss";

type Phase = "idle" | "outgoing" | "covered" | "incoming";
type RouteKind = "expedition" | "archive" | "species" | "about" | "other";

const chapterImages: Record<string, string> = {
  "dawn-of-titans": sceneArt("/assets-optimized/scene-01/s01-terrain-v2.webp"),
  "the-ancient-forest":
    "/assets-optimized/scene-02/s02-forest-entrance-base-960.webp",
  "masters-of-the-sky": "/assets-optimized/scene-03/s03-sky-base.webp",
  "river-of-armor": "/assets-optimized/scene-04/s04-river-cloudless-plate.png",
  "into-the-depths": "/assets-optimized/scene-05/s05-ocean-base.webp",
  "the-king-of-the-cretaceous":
    "/assets-optimized/scene-06/s06-volcanic-base.webp",
};

function kind(pathname: string): RouteKind {
  if (pathname === "/") return "expedition";
  if (pathname === "/archive") return "archive";
  if (pathname.startsWith("/archive/")) return "species";
  if (pathname === "/about") return "about";
  return "other";
}

function treatment(from: string, to: string) {
  const source = kind(from);
  const target = kind(to);
  if (target === "expedition") return "world-return";
  if (source === "expedition" && target === "archive") return "museum-entry";
  if (source === "archive" && target === "species") return "exhibit-focus";
  if (source === "species" && target === "archive") return "collection-return";
  if (source === "species" && target === "species") return "exhibit-shift";
  return "editorial";
}

function imageFor(url: URL) {
  if (url.pathname === "/")
    return chapterImages[url.hash.slice(1)] ?? chapterImages["dawn-of-titans"];
  if (url.pathname === "/archive")
    return "/assets-optimized/scene-06/s06-trex-master.webp";
  if (url.pathname === "/about")
    return "/assets-optimized/scene-06/s06-volcanic-base.webp";
  const entry = speciesBySlug.get(url.pathname.slice("/archive/".length));
  return entry ? exhibitArt[entry.id].environmentImage : undefined;
}

function tintFor(pathname: string) {
  if (pathname === "/about") return "#594132";
  if (pathname === "/archive") return "#233c32";
  if (pathname === "/") return "#315546";
  const entry = speciesBySlug.get(pathname.slice("/archive/".length));
  return entry ? exhibitArt[entry.id].glow : "#243a34";
}

function startImage(src: string | undefined) {
  if (!src) return;
  const image = new Image();
  image.decoding = "async";
  image.src = src;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const routePosition = (pathname: string, search: string) =>
  `${pathname}${search}`;

/** One route-change lifecycle; chapter-to-chapter scrolling remains in the expedition. */
export function GlobalPageTransition({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const setScrollPaused = useScrollPause();
  const [phase, setPhase] = useState<Phase>("idle");
  const [variant, setVariant] = useState("editorial");
  const [tint, setTint] = useState("#243a34");
  const locationRef = useRef(location);
  const sequence = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const frames = useRef<number[]>([]);
  const positions = useRef(new Map<string, number>());
  const pending = useRef<string | null>(null);

  const cancel = () => {
    sequence.current += 1;
    window.clearTimeout(timer.current);
    frames.current.forEach(cancelAnimationFrame);
    frames.current = [];
  };

  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    const capturePop = () => {
      const current = locationRef.current;
      positions.current.set(
        routePosition(current.pathname, current.search),
        window.scrollY,
      );
    };
    window.addEventListener("popstate", capturePop);
    return () => {
      cancel();
      setScrollPaused(false);
      window.removeEventListener("popstate", capturePop);
      window.history.scrollRestoration = previous;
    };
    // The controller and its scroll runtime mount together for the layout lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    const previous = locationRef.current;
    const routeChanged = previous.pathname !== location.pathname;
    if (!routeChanged) {
      locationRef.current = location;
      return;
    }

    if (!pending.current && navigationType !== "POP")
      positions.current.set(
        routePosition(previous.pathname, previous.search),
        window.scrollY,
      );
    locationRef.current = location;
    cancel();
    const id = sequence.current;
    pending.current = null;
    setVariant(treatment(previous.pathname, location.pathname));
    setTint(tintFor(location.pathname));
    setPhase(reducedMotion() ? "idle" : "covered");

    const target =
      location.pathname === "/"
        ? navigationType === "POP" && !location.hash
          ? positions.current.get(
              routePosition(location.pathname, location.search),
            )
          : undefined
        : positions.current.get(
            routePosition(location.pathname, location.search),
          );
    const firstFrame = requestAnimationFrame(() => {
      if (id !== sequence.current) return;
      if (typeof target === "number") {
        const oldBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = "auto";
        window.scrollTo(0, target);
        document.documentElement.style.scrollBehavior = oldBehavior;
      } else if (location.pathname !== "/" && !location.hash) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      ScrollTrigger.refresh();
      const secondFrame = requestAnimationFrame(() => {
        if (id !== sequence.current) return;
        // Pinned spacers are measured during refresh. The expedition's initial
        // hash scroll may have used the unpinned position on its first frame.
        const chapter =
          location.pathname === "/" && location.hash
            ? document.getElementById(location.hash.slice(1))
            : null;
        setScrollPaused(false, chapter?.offsetTop ?? target);
        if (!reducedMotion()) setPhase("incoming");
        timer.current = window.setTimeout(
          () => {
            if (id !== sequence.current) return;
            setPhase("idle");
            const heading = document.querySelector<HTMLElement>("#main h1");
            heading?.setAttribute("tabindex", "-1");
            heading?.focus({ preventScroll: true });
          },
          reducedMotion() ? 0 : 430,
        );
      });
      frames.current.push(secondFrame);
    });
    frames.current.push(firstFrame);
  }, [location, navigationType, setScrollPaused]);

  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const element = event.target;
    if (!(element instanceof Element)) return;
    const anchor = element.closest<HTMLAnchorElement>("a[href]");
    if (
      !anchor ||
      (anchor.target && anchor.target !== "_self") ||
      anchor.hasAttribute("download")
    )
      return;
    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    const base = import.meta.env.BASE_URL;
    if (!url.pathname.startsWith(base)) return;
    const pathname = `/${url.pathname.slice(base.length)}`;
    if (pathname === location.pathname) return;
    // React Router uses paths relative to its basename, while anchors contain
    // the full browser path (including the GitHub Pages project prefix).
    url.pathname = pathname;

    event.preventDefault();
    event.stopPropagation();
    positions.current.set(
      routePosition(location.pathname, location.search),
      window.scrollY,
    );
    startImage(imageFor(url));
    if (pathname.startsWith("/archive/"))
      startImage(
        speciesBySlug.get(pathname.slice("/archive/".length))?.primaryImage,
      );
    cancel();
    const id = sequence.current;
    pending.current = `${pathname}${url.search}${url.hash}`;
    setVariant(treatment(location.pathname, pathname));
    setTint(tintFor(pathname));
    if (reducedMotion()) {
      navigate(pending.current);
      return;
    }
    setScrollPaused(true);
    setPhase("outgoing");
    timer.current = window.setTimeout(() => {
      if (id !== sequence.current || !pending.current) return;
      navigate(pending.current);
    }, 190);
  };

  return (
    <div
      onClickCapture={onClickCapture}
      data-page-transition={phase}
      data-transition-kind={variant}
    >
      {children}
      {phase !== "idle" && (
        <div
          className={styles.atmosphere}
          data-phase={phase}
          data-kind={variant}
          style={{ "--transition-tint": tint } as CSSProperties}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
