import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SceneLayerConfig } from "../../types/scene";
import { dawnDepth, dawnDepthNames } from "./depthConfig";

gsap.registerPlugin(ScrollTrigger);

type CameraKey = { at: number; x: number; y: number; zoom: number };

// One camera transform carries the panorama, both animals, their shadows and
// the foot-level foreground detail. X and Y are fractions of the viewport.
const desktopCamera: CameraKey[] = [
  { at: 0, x: 0, y: 0, zoom: 1 },
  { at: 0.2, x: -0.006, y: -0.003, zoom: 1.078 },
  { at: 0.45, x: -0.022, y: -0.008, zoom: 1.299 },
  { at: 0.75, x: -0.038, y: -0.015, zoom: 1.455 },
  { at: 0.9, x: -0.038, y: -0.015, zoom: 1.455 },
  { at: 1, x: -0.045, y: -0.017, zoom: 1.26 },
];

const mobileCamera: CameraKey[] = [
  { at: 0, x: 0, y: 0, zoom: 1 },
  { at: 0.2, x: -0.002, y: -0.001, zoom: 1.039 },
  { at: 0.45, x: -0.006, y: -0.004, zoom: 1.156 },
  { at: 0.75, x: -0.008, y: -0.007, zoom: 1.2756 },
  { at: 0.9, x: -0.008, y: -0.007, zoom: 1.2756 },
  { at: 1, x: -0.012, y: -0.009, zoom: 1.13 },
];

const smooth = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

function cameraAt(progress: number, mobile: boolean) {
  const keys = mobile ? mobileCamera : desktopCamera;
  const nextIndex = keys.findIndex((key) => key.at >= Math.min(1, progress));
  if (nextIndex <= 0) return keys[0];
  const next = keys[nextIndex];
  const prior = keys[nextIndex - 1];
  const blend = smooth((progress - prior.at) / (next.at - prior.at));
  return {
    x: prior.x + (next.x - prior.x) * blend,
    y: prior.y + (next.y - prior.y) * blend,
    zoom: prior.zoom + (next.zoom - prior.zoom) * blend,
  };
}

export function createDawnTimeline(
  section: HTMLElement,
  onProgress: (value: number) => void,
) {
  const layers = new Map(
    Array.from(
      section.querySelectorAll<HTMLElement>("[data-scroll-layer]"),
      (node) => [node.dataset.scrollLayer!, node] as const,
    ),
  );
  const layer = (id: string) => layers.get(id) ?? null;
  const world = layer("world-camera");
  const hero = section.querySelector<HTMLElement>("[data-hero-copy]");
  const chapter = section.querySelector<HTMLElement>("[data-chapter-copy]");
  const veil = section.querySelector<HTMLElement>("[data-transition]");
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const driver = { progress: 0 };

  const render = (progress: number) => {
    const mobile = window.matchMedia("(max-width: 700px)").matches;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const pose = cameraAt(progress, mobile);
    const reveal = smooth((progress - 0.16) / 0.39);
    const exit = smooth((progress - 0.87) / 0.13);

    gsap.set(world, {
      x: pose.x * width,
      y: pose.y * height,
      scale: pose.zoom,
      force3D: false,
    });
    for (const name of dawnDepthNames) {
      const depth = dawnDepth[name].scrollDepth;
      gsap.set(layer(`v2-${name}`), {
        x:
          pose.x * width * depth +
          (name === "fern" ? -0.08 * reveal * width : 0),
        y:
          pose.y * height * depth +
          (name === "branch"
            ? -0.17 * reveal * height
            : name === "fern"
              ? 0.07 * reveal * height
              : 0),
        scale: 1 + (pose.zoom - 1) * depth,
        force3D: false,
      });
    }
    section.dataset.cameraZoom = pose.zoom.toFixed(3);
    gsap.set(layer("tree-massive"), {
      x: (-0.08 * reveal + 0.12 * exit) * width,
      scale: 1 + 0.025 * reveal + 0.025 * exit,
    });
    gsap.set(layer("canopy-top"), {
      y: (-0.17 * reveal + 0.15 * exit) * height,
    });
    gsap.set(layer("fern-left"), {
      x: (-0.16 * reveal + 0.11 * exit) * width,
      y: 0.018 * reveal * height,
    });
    gsap.set(layer("foreground-right"), {
      x: (0.17 * reveal - 0.13 * exit) * width,
      y: 0.012 * reveal * height,
    });
    gsap.set(layer("extra-leaf"), {
      x: (0.21 * reveal - 0.13 * exit) * width,
      y: -0.02 * reveal * height,
    });
    gsap.set(layer("dew-leaf"), {
      x: 0.37 * reveal * width,
      y: 0.1 * reveal * height,
      autoAlpha: 1 - smooth((progress - 0.06) / 0.32),
    });
    gsap.set(layer("sunbeams"), { opacity: 0.58 + 0.1 * reveal });
    gsap.set(layer("pollen"), {
      y: -0.018 * reveal * height,
      opacity: 0.55 + 0.08 * reveal,
    });
    gsap.set(layer("deep-fog"), {
      x: -0.01 * reveal * width,
      opacity: 0.22 - 0.06 * reveal,
    });
    const heroFade = smooth((progress - 0.22) / 0.17);
    const chapterFade = smooth((progress - 0.43) / 0.18);
    gsap.set(hero, { autoAlpha: 1 - heroFade, y: -20 * heroFade });
    gsap.set(chapter, {
      autoAlpha: chapterFade * (1 - smooth((progress - 0.91) / 0.09)),
      y: 24 * (1 - chapterFade),
    });
    gsap.set(veil, { opacity: 0.24 * exit });
    onProgress(progress);
  };

  if (touch) {
    // Safari can resize its chrome without refreshing ScrollTrigger. Use the
    // CSS sticky frame itself as the camera's end point on every touch scroll.
    const viewport = section.querySelector<HTMLElement>("#dawn-viewport")!;
    let last = -1;
    const sync = () => {
      const rect = section.getBoundingClientRect();
      if (last === 1 && rect.bottom < 0) return;
      const distance = Math.max(1, rect.height - viewport.clientHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / distance));
      if (progress === last) return;
      last = progress;
      render(progress);
    };
    const resize = () => {
      last = -1;
      sync();
    };
    const context = gsap.context(sync, section);
    const observer = new ResizeObserver(resize);
    observer.observe(viewport);
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("pageshow", resize);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", sync);
      window.removeEventListener("pageshow", resize);
      delete section.dataset.cameraZoom;
      context.revert();
    };
  }

  const context = gsap.context(() => {
    render(0);
    gsap.to(driver, {
      progress: 1,
      duration: 1,
      ease: "none",
      onUpdate: () => render(driver.progress),
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        pin: document.getElementById("dawn-viewport"),
        pinSpacing: false,
        scrub: 0.8,
        invalidateOnRefresh: true,
      },
    });
  }, section);
  // Browser scroll restoration may happen after the first timeline render.
  // Reconcile the camera with the restored scroll position once layout settles.
  const syncRestoredScroll = () => {
    if (driver.progress > 0.01) return;
    const distance = Math.max(1, section.offsetHeight - window.innerHeight);
    const restored = Math.max(
      0,
      Math.min(1, (window.scrollY - section.offsetTop) / distance),
    );
    if (restored > 0.01) {
      driver.progress = restored;
      render(restored);
    }
  };
  const restoreFrame = requestAnimationFrame(syncRestoredScroll);
  const restoreTimer = window.setTimeout(syncRestoredScroll, 300);
  window.addEventListener("pageshow", syncRestoredScroll);
  return () => {
    cancelAnimationFrame(restoreFrame);
    clearTimeout(restoreTimer);
    window.removeEventListener("pageshow", syncRestoredScroll);
    delete section.dataset.cameraZoom;
    context.revert();
  };
}

export function startPointerMotion(
  section: HTMLElement,
  layers: SceneLayerConfig[],
) {
  const target = { x: 0, y: 0 };
  type Corner = "left" | "right" | null;
  const nodes: {
    motion: SceneLayerConfig["motion"];
    node: HTMLElement | null;
    current: { x: number; y: number };
    corner: Corner;
  }[] = layers
    .filter(
      (layer) =>
        !["valley-base", "sauropod-upright", "sauropod-hero"].includes(
          layer.id,
        ),
    )
    .map((layer) => ({
      motion: layer.motion,
      node: section.querySelector<HTMLElement>(
        `[data-pointer-layer="${layer.id}"]`,
      ),
      current: { x: 0, y: 0 },
      corner:
        layer.id === "fern-left"
          ? "left"
          : layer.id === "foreground-right"
            ? "right"
            : null,
    }));
  nodes.push({
    motion: {
      pointerX: 45,
      pointerY: 28,
      smoothing: 0.105,
      scrollX: 0,
      scrollY: 0,
      scaleFrom: 1,
      scaleTo: 1,
      cameraZ: 95,
    },
    node: section.querySelector<HTMLElement>(
      '[data-pointer-layer="extra-leaf"]',
    ),
    current: { x: 0, y: 0 },
    corner: null,
  });
  nodes.push({
    motion: {
      pointerX: 48,
      pointerY: 10,
      smoothing: 0.075,
      scrollX: 0,
      scrollY: 0,
      scaleFrom: 1,
      scaleTo: 1,
      cameraZ: 0,
    },
    node: section.querySelector<HTMLElement>(
      '[data-pointer-layer="world-camera"]',
    ),
    current: { x: 0, y: 0 },
    corner: null,
  });
  for (const name of dawnDepthNames) {
    const { pointerX, pointerY } = dawnDepth[name];
    nodes.push({
      motion: {
        pointerX,
        pointerY,
        smoothing: 0.075,
        scrollX: 0,
        scrollY: 0,
        scaleFrom: 1,
        scaleTo: 1,
        cameraZ: 0,
      },
      node: section.querySelector<HTMLElement>(
        `[data-pointer-layer="v2-${name}"]`,
      ),
      current: { x: 0, y: 0 },
      corner: name === "fern" ? "left" : name === "side" ? "right" : null,
    });
  }
  let frame = 0;
  const reset = () => {
    target.x = 0;
    target.y = 0;
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const rect = section.getBoundingClientRect();
    target.x = Math.max(
      -1,
      Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1),
    );
    target.y = Math.max(
      -1,
      Math.min(1, (event.clientY / window.innerHeight) * 2 - 1),
    );
  };
  const tick = () => {
    const factor = Math.min(1, window.innerWidth / 1440);
    for (const { motion, node, current, corner } of nodes) {
      if (!node) continue;
      current.x += (target.x - current.x) * motion.smoothing;
      current.y += (target.y - current.y) * motion.smoothing;
      // Corner plants can move across their full depth range while their roots
      // remain beyond the side and bottom edges of the viewport.
      const x =
        (corner === "left"
          ? (current.x - 1) / 2
          : corner === "right"
            ? (current.x + 1) / 2
            : current.x) *
        motion.pointerX *
        factor;
      const y =
        (corner ? (current.y + 1) / 2 : current.y) * motion.pointerY * factor;
      node.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
    }
    frame = requestAnimationFrame(tick);
  };
  section.addEventListener("pointermove", move);
  section.addEventListener("pointerleave", reset);
  window.addEventListener("blur", reset);
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    section.removeEventListener("pointermove", move);
    section.removeEventListener("pointerleave", reset);
    window.removeEventListener("blur", reset);
  };
}
