import { useEffect, useRef, useState, type RefObject } from "react";
import { usePreferences } from "../../features/preferences";
import { skyLayers } from "./skyConfig";
import { createRainRenderer, type RainPlane } from "./skyRain";
import { createWaterRenderer } from "./skyWater";
import { createSkyFlock } from "./skyFlock";
import {
  sampleSkyFlight,
  skyInspectionAvailability,
  skyPhase,
  type SkyPhase,
} from "./skyFlight";
import { applySkyFlight } from "./skyFlightRuntime";
import { updateSkyHotspots } from "./skyHotspotProjection";
import { createSkyShadow } from "./skyShadow";
import {
  mountPterosaurRig,
  type PterosaurController,
} from "./pterosaurRigRuntime";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

interface CloudSprite {
  image: HTMLImageElement;
  speed: number;
  drift: number;
  baseLeft: number;
  width: number;
  phase: number;
  wraps: number;
}

const cloudSpeeds: Record<string, number> = {
  farClouds: 4.5,
  midClouds: 13,
  nearClouds: 26,
};

function boltPaths(seed: number) {
  let x = 83;
  let y = 8;
  const points: [number, number][] = [[x, y]];
  for (let index = 0; index < 13; index++) {
    x += Math.sin(seed * 1.7 + index * 3.7) * (index % 3 === 0 ? 11 : 6);
    y += 13 + (index % 4) * 2;
    points.push([x, y]);
  }
  const path = (list: [number, number][]) =>
    list
      .map(
        ([px, py], index) =>
          `${index ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`,
      )
      .join(" ");
  const branchStart = points[6];
  const branch: [number, number][] = [
    branchStart,
    [branchStart[0] - 16, branchStart[1] + 20],
    [branchStart[0] - 12, branchStart[1] + 37],
    [branchStart[0] - 27, branchStart[1] + 53],
  ];
  return { main: path(points), branch: path(branch) };
}

export function useSkyAnimation(
  ref: RefObject<HTMLElement | null>,
  ready: boolean,
  near: boolean,
  inspecting: boolean,
) {
  const { motionEnabled, quality } = usePreferences();
  const [inView, setInView] = useState(false);
  const [phase, setPhase] = useState<SkyPhase>(1);
  const [inspectionAvailable, setInspectionAvailable] = useState(false);
  const [inspectionInteractive, setInspectionInteractive] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const timeRef = useRef(0);
  const flightClockRef = useRef(0);
  const inspectingRef = useRef(inspecting);
  inspectingRef.current = inspecting;
  const qualityRef = useRef(quality);
  qualityRef.current = quality;
  const rigRef = useRef<PterosaurController | null>(null);
  const flockRef = useRef<Awaited<ReturnType<typeof createSkyFlock>> | null>(
    null,
  );
  const shadowRef = useRef<Awaited<ReturnType<typeof createSkyShadow>> | null>(
    null,
  );
  const pointerRef = useRef({ targetX: 0, targetY: 0, x: 0, y: 0 });
  const progressRef = useRef(0);
  const running =
    ready && near && inView && visible && motionEnabled && !reduced;

  useEffect(() => {
    const section = ref.current;
    if (!section || !ready) return;
    let disposed = false;
    const resize = () =>
      rigRef.current?.render(
        timeRef.current,
        progressRef.current,
        qualityRef.current,
      );
    void mountPterosaurRig(section, quality)
      .then((rig) => {
        if (disposed) rig.dispose();
        else {
          rigRef.current = rig;
          if (!running) rig.static(progressRef.current);
          updateSkyHotspots(section, progressRef.current);
        }
      })
      .catch((error: unknown) => {
        const root = section.querySelector<HTMLElement>("[data-ptero-rig]");
        if (root) root.dataset.rigError = String(error);
      });
    const shadowCanvas =
      section.querySelector<HTMLCanvasElement>("[data-sky-shadow]")!;
    const cliffImage = section.querySelector<HTMLImageElement>(
      '[data-sky-layer="cliffs"] img',
    )!;
    const rigCanvas =
      section.querySelector<HTMLCanvasElement>("[data-ptero-mesh]")!;
    const body = section.querySelector<HTMLImageElement>("[data-ptero-body]")!;
    void Promise.all([cliffImage.decode(), body.decode()])
      .then(() =>
        createSkyShadow(shadowCanvas, cliffImage, rigCanvas, body, quality),
      )
      .then((shadow) => {
        if (!disposed) {
          shadowRef.current = shadow;
          if (!running) {
            const mobile =
              section.querySelector<HTMLElement>("[data-sky-viewport]")!
                .clientWidth <= 700;
            shadow.draw(
              sampleSkyFlight(progressRef.current, 0, mobile),
              Boolean(rigRef.current),
            );
          }
        }
      })
      .catch((error: unknown) => {
        shadowCanvas.dataset.shadowError = String(error);
      });
    const flockCanvas = section.querySelector<HTMLCanvasElement>(
      "[data-sky-far-flyers]",
    )!;
    void createSkyFlock(flockCanvas)
      .then((flock) => {
        if (!disposed) {
          flockRef.current = flock;
          if (!running) {
            const mobile =
              section.querySelector<HTMLElement>("[data-sky-viewport]")!
                .clientWidth <= 700;
            flock.draw(
              progressRef.current,
              0,
              0,
              0,
              0,
              0,
              mobile,
              qualityRef.current,
            );
          }
        }
      })
      .catch((error: unknown) => {
        flockCanvas.dataset.flyerError = String(error);
      });
    window.addEventListener("resize", resize);
    return () => {
      disposed = true;
      window.removeEventListener("resize", resize);
      rigRef.current?.dispose();
      rigRef.current = null;
      flockRef.current = null;
      shadowRef.current = null;
    };
    // The renderer is created once per mounted scene; animation and quality are
    // supplied by the shared sky clock below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, ref]);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [ref]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    const visibility = () => setVisible(!document.hidden);
    media.addEventListener("change", update);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const viewport = section.querySelector<HTMLElement>("[data-sky-viewport]");
    if (!viewport) return;
    let lastEdge: number | undefined;
    const update = () => {
      const rect = section.getBoundingClientRect();
      const range = Math.max(1, rect.height - window.innerHeight);
      progressRef.current = clamp(-rect.top / range);
      // Avoid drawing the static rig, shadow and flock on every scroll in other chapters.
      if (
        lastEdge === progressRef.current &&
        (rect.bottom <= 0 || rect.top >= innerHeight)
      )
        return;
      lastEdge = progressRef.current;
      section.dataset.progress = (progressRef.current * 100).toFixed(1);
      const nextPhase = skyPhase(progressRef.current);
      setPhase((previous) => (previous === nextPhase ? previous : nextPhase));
      const mobile = viewport.clientWidth <= 700;
      const sample = sampleSkyFlight(progressRef.current, 0, mobile);
      const inspection = skyInspectionAvailability(sample);
      setInspectionAvailable((previous) =>
        previous === inspection.available ? previous : inspection.available,
      );
      const interactive = inspection.available && inspection.opacity >= 0.99;
      setInspectionInteractive((previous) =>
        previous === interactive ? previous : interactive,
      );
      section.style.setProperty(
        "--sky-inspection-opacity",
        inspection.opacity.toFixed(3),
      );
      if (!running) {
        applySkyFlight(
          section,
          sample,
          progressRef.current,
          { x: 0, y: 0 },
          { x: 0, y: 0 },
          mobile,
          viewport.clientWidth <= 1100,
          true,
        );
        rigRef.current?.static(progressRef.current);
        flockRef.current?.draw(
          progressRef.current,
          0,
          0,
          0,
          0,
          0,
          mobile,
          qualityRef.current,
        );
        shadowRef.current?.draw(sample, Boolean(rigRef.current));
        updateSkyHotspots(section, progressRef.current);
      }
    };
    const pointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = viewport.getBoundingClientRect();
      pointerRef.current.targetX =
        clamp((event.clientX - box.left) / box.width) * 2 - 1;
      pointerRef.current.targetY =
        clamp((event.clientY - box.top) / box.height) * 2 - 1;
    };
    const pointerLeave = () => {
      pointerRef.current.targetX = 0;
      pointerRef.current.targetY = 0;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    viewport.addEventListener("pointermove", pointerMove);
    viewport.addEventListener("pointerleave", pointerLeave);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      viewport.removeEventListener("pointermove", pointerMove);
      viewport.removeEventListener("pointerleave", pointerLeave);
    };
  }, [ref, ready, running]);

  useEffect(() => {
    const section = ref.current;
    if (!section || !ready) return;
    if (!motionEnabled || reduced) {
      for (const node of section.querySelectorAll<HTMLElement>(
        "[data-sky-layer]",
      )) {
        for (const part of ["camera", "pointer", "idle"] as const) {
          const element = node.querySelector<HTMLElement>(`[data-sky-${part}]`);
          element?.removeAttribute("style");
        }
      }
      for (const image of section.querySelectorAll<HTMLImageElement>(
        "[data-sky-cloud]",
      ))
        image.style.transform = "";
      for (const canvas of section.querySelectorAll<HTMLCanvasElement>(
        "[data-sky-rain], [data-sky-water]",
      )) {
        canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
        canvas.dataset.particleActive = "0";
      }
      for (const node of section.querySelectorAll<HTMLElement | SVGElement>(
        "[data-sky-haze], [data-sky-sunlight], [data-sky-rock-light], [data-sky-lightning], [data-sky-lightning-glow]",
      ))
        node.removeAttribute("style");
      section.dataset.skyRunning = "false";
      rigRef.current?.static(progressRef.current);
      const viewport = section.querySelector<HTMLElement>(
        "[data-sky-viewport]",
      );
      if (viewport) {
        const sample = sampleSkyFlight(
          progressRef.current,
          0,
          viewport.clientWidth <= 700,
        );
        applySkyFlight(
          section,
          sample,
          progressRef.current,
          { x: 0, y: 0 },
          { x: 0, y: 0 },
          viewport.clientWidth <= 700,
          viewport.clientWidth <= 1100,
          true,
        );
        flockRef.current?.draw(
          progressRef.current,
          0,
          0,
          0,
          0,
          0,
          viewport.clientWidth <= 700,
          quality,
        );
        shadowRef.current?.draw(sample, Boolean(rigRef.current));
        updateSkyHotspots(section, progressRef.current);
      }
    }
  }, [motionEnabled, quality, ready, reduced, ref]);

  useEffect(() => {
    const section = ref.current;
    if (!section || !running) return;
    const viewport = section.querySelector<HTMLElement>("[data-sky-viewport]")!;
    const rainCanvases = Object.fromEntries(
      (["far", "mid", "near"] as RainPlane[]).map((plane) => [
        plane,
        section.querySelector<HTMLCanvasElement>(`[data-sky-rain="${plane}"]`)!,
      ]),
    ) as Record<RainPlane, HTMLCanvasElement>;
    const rain = createRainRenderer(rainCanvases, quality);
    const waterCanvas =
      section.querySelector<HTMLCanvasElement>("[data-sky-water]")!;
    const cliffImage = section.querySelector<HTMLImageElement>(
      '[data-sky-layer="cliffs"] img',
    )!;
    let water: Awaited<ReturnType<typeof createWaterRenderer>> | null = null;
    let disposed = false;
    void createWaterRenderer(
      waterCanvas,
      cliffImage,
      matchMedia("(pointer: coarse)").matches ? "light" : quality,
    )
      .then((renderer) => {
        if (!disposed) water = renderer;
      })
      .catch((error: unknown) => {
        waterCanvas.dataset.waterError = String(error);
      });
    const clouds: CloudSprite[] = [
      ...section.querySelectorAll<HTMLImageElement>("[data-sky-cloud]"),
    ].map((image, index) => ({
      image,
      speed:
        cloudSpeeds[image.dataset.skyCloud!] *
        (image.dataset.cloudCopy === "echo" ? 0.86 : 1),
      drift: Number(image.dataset.cloudTravel || 0),
      baseLeft: image.offsetLeft,
      width: image.offsetWidth,
      phase: index * 0.83,
      wraps: Number(image.dataset.cloudWrap || 0),
    }));
    const layers = skyLayers.map((config) => {
      const layer = section.querySelector<HTMLElement>(
        `[data-sky-layer="${config.id}"]`,
      )!;
      return {
        config,
        layer,
        camera: layer.querySelector<HTMLElement>("[data-sky-camera]")!,
        pointer: layer.querySelector<HTMLElement>("[data-sky-pointer]")!,
        idle: layer.querySelector<HTMLElement>("[data-sky-idle]")!,
      };
    });
    const sun = section.querySelector<HTMLElement>("[data-sky-sunlight]")!;
    const rockLight = section.querySelector<HTMLElement>(
      "[data-sky-rock-light]",
    )!;
    const hazeFar = section.querySelector<HTMLElement>(
      '[data-sky-haze="far"]',
    )!;
    const hazeNear = section.querySelector<HTMLElement>(
      '[data-sky-haze="near"]',
    )!;
    const lightning = section.querySelector<SVGElement>(
      "[data-sky-lightning]",
    )!;
    const glow = section.querySelector<HTMLElement>(
      "[data-sky-lightning-glow]",
    )!;
    let nextLightning = timeRef.current + 27;
    let strikeAt = -10;
    let strikes = Number(section.dataset.lightningCount || 0);
    let last = 0;
    let raf = 0;
    let frames = 0;
    let renderTotal = 0;
    const resize = () => {
      rain.resize(viewport.clientWidth, viewport.clientHeight);
      for (const cloud of clouds) {
        cloud.baseLeft = cloud.image.offsetLeft;
        cloud.width = cloud.image.offsetWidth;
      }
    };
    resize();
    window.addEventListener("resize", resize);
    section.dataset.skyRunning = "true";

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (last && now - last < (quality === "light" ? 45 : 29)) return;
      const start = performance.now();
      const dt = last ? Math.min(0.06, (now - last) / 1000) : 0;
      last = now;
      const scale = Math.max(
        1,
        Math.min(30, Number(section.dataset.skyTimeScale || 1)),
      );
      const step = dt * scale;
      const time = (timeRef.current += step);
      if (!inspectingRef.current) flightClockRef.current += step;
      const progress = smooth(progressRef.current);
      const wind =
        0.22 + 0.055 * Math.sin(time * 0.19) + 0.025 * Math.sin(time * 0.43);
      const mobile = viewport.clientWidth <= 700;
      const tablet = viewport.clientWidth <= 1100;
      const pointerScale = mobile ? 0 : tablet ? 0.67 : 1;
      const pointer = pointerRef.current;
      const ease = 1 - Math.exp(-dt * 5.2);
      if (!inspectingRef.current) {
        pointer.x += (pointer.targetX - pointer.x) * ease;
        pointer.y += (pointer.targetY - pointer.y) * ease;
      }
      const idleTime = flightClockRef.current;
      const idleX =
        (14 * Math.sin(idleTime * 0.24) + 7 * Math.sin(idleTime * 0.39 + 1.2)) *
        (mobile ? 0.55 : 1);
      const idleY =
        (8 * Math.sin(idleTime * 0.2 + 0.6) + 4 * Math.sin(idleTime * 0.33)) *
        (mobile ? 0.55 : 1);
      const idleScale = mobile
        ? 1.006 + 0.005 * Math.sin(idleTime * 0.26)
        : 1.011 + 0.008 * Math.sin(idleTime * 0.24);

      const flightTime =
        import.meta.env.DEV && section.dataset.skyFlightFrozen === "true"
          ? 0
          : time;
      const flight = sampleSkyFlight(
        progressRef.current,
        import.meta.env.DEV && section.dataset.skyFlightFrozen === "true"
          ? flightTime
          : flightClockRef.current,
        mobile,
      );
      applySkyFlight(
        section,
        flight,
        progressRef.current,
        pointer,
        { x: idleX, y: idleY },
        mobile,
        tablet,
        false,
      );

      for (const {
        config,
        layer,
        camera,
        pointer: pointerNode,
        idle,
      } of layers) {
        const foreground =
          config.id === "leftRock" || config.id === "rightRock";
        const direction = config.id === "leftRock" ? -1 : 1;
        const spread = foreground
          ? direction *
            Math.min(
              viewport.clientWidth * (mobile ? 0.1 : tablet ? 0.12 : 0.145),
              220,
            ) *
            progress
          : 0;
        const cameraX =
          spread + (foreground ? 0 : (config.depth - 0.35) * 14 * progress);
        const cameraY = foreground
          ? 0
          : config.id === "sky"
            ? -5 * progress
            : 25 * config.depth * progress;
        const cameraScale =
          1 +
          (foreground
            ? mobile
              ? 0.06
              : 0.09
            : config.id === "cliffs"
              ? 0.055
              : config.id === "mountains"
                ? 0.03
                : 0.01) *
            progress;
        camera.style.setProperty("--camera-x", `${cameraX.toFixed(2)}px`);
        camera.style.setProperty("--camera-y", `${cameraY.toFixed(2)}px`);
        camera.style.setProperty("--camera-scale", cameraScale.toFixed(4));
        pointerNode.style.setProperty(
          "--pointer-x",
          `${(-pointer.x * config.maxTravelX * pointerScale).toFixed(2)}px`,
        );
        pointerNode.style.setProperty(
          "--pointer-y",
          `${(-pointer.y * config.maxTravelY * pointerScale).toFixed(2)}px`,
        );
        const idleDepth = 0.24 + config.depth * 0.76;
        idle.style.setProperty(
          "--idle-x",
          `${(idleX * idleDepth).toFixed(2)}px`,
        );
        idle.style.setProperty(
          "--idle-y",
          `${(idleY * idleDepth).toFixed(2)}px`,
        );
        idle.style.setProperty(
          "--idle-scale",
          (1 + (idleScale - 1) * idleDepth).toFixed(4),
        );
        layer.dataset.cameraX = cameraX.toFixed(1);
        layer.dataset.pointerX = (
          -pointer.x *
          config.maxTravelX *
          pointerScale
        ).toFixed(1);
      }

      for (const cloud of clouds) {
        cloud.drift += cloud.speed * step * (0.85 + wind * 0.5);
        if (cloud.baseLeft + cloud.drift > viewport.clientWidth + 155) {
          cloud.drift = -cloud.width - 155 - cloud.baseLeft;
          cloud.wraps++;
          cloud.image.dataset.cloudWrap = String(cloud.wraps);
          cloud.image.dataset.wrapOutside = "true";
        }
        const y = Math.sin(time * 0.18 + cloud.phase) * (cloud.speed / 9);
        const stretch = 1 + 0.006 * Math.sin(time * 0.31 + cloud.phase);
        cloud.image.style.transform = `translate3d(${cloud.drift.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${stretch.toFixed(4)})`;
        cloud.image.dataset.cloudTravel = cloud.drift.toFixed(1);
      }

      const intensity = 0.32 + 0.53 * smooth(progress / 0.65);
      rain.draw(step, wind, intensity);
      water?.draw(time, wind);
      rigRef.current?.render(
        time,
        progress,
        quality,
        flight.scriptedWing,
        inspectingRef.current,
      );
      updateSkyHotspots(section, progressRef.current);
      flockRef.current?.draw(
        progressRef.current,
        time,
        pointer.x,
        pointer.y,
        idleX,
        idleY,
        mobile,
        quality,
      );
      shadowRef.current?.draw(flight, Boolean(rigRef.current));
      hazeFar.style.setProperty(
        "--haze-far-x",
        `${(time * 1.15 * wind).toFixed(1)}px`,
      );
      hazeFar.style.setProperty(
        "--haze-far-opacity",
        (0.25 + 0.07 * Math.sin(time * 0.17)).toFixed(3),
      );
      hazeNear.style.setProperty(
        "--haze-near-x",
        `${(time * 1.9 * wind).toFixed(1)}px`,
      );
      hazeNear.style.setProperty(
        "--haze-near-opacity",
        (0.27 + 0.06 * Math.sin(time * 0.23 + 2)).toFixed(3),
      );
      sun.style.setProperty(
        "--sun-opacity",
        (
          0.27 +
          0.12 * Math.sin(time * 0.22) -
          0.045 * Math.sin(time * 0.13 + 1)
        ).toFixed(3),
      );
      sun.style.setProperty(
        "--sun-x",
        `${(6 * Math.sin(time * 0.16)).toFixed(2)}px`,
      );
      sun.style.setProperty(
        "--sun-y",
        `${(3 * Math.sin(time * 0.11)).toFixed(2)}px`,
      );
      sun.style.setProperty(
        "--sun-angle",
        `${(1.3 * Math.sin(time * 0.1)).toFixed(2)}deg`,
      );
      sun.style.setProperty(
        "--ray-one",
        (0.2 + 0.11 * Math.sin(time * 0.27 + 0.5)).toFixed(3),
      );
      sun.style.setProperty(
        "--ray-two",
        (0.17 + 0.09 * Math.sin(time * 0.21 + 2)).toFixed(3),
      );
      rockLight.style.setProperty(
        "--rock-light-opacity",
        (0.055 + 0.04 * Math.sin(time * 0.2 + 0.4)).toFixed(3),
      );

      if (
        (!inspectingRef.current &&
          section.hasAttribute("data-sky-lightning-now")) ||
        (!inspectingRef.current && time >= nextLightning)
      ) {
        section.removeAttribute("data-sky-lightning-now");
        strikeAt = time;
        strikes++;
        section.dataset.lightningCount = String(strikes);
        nextLightning = time + 27 + ((strikes * 7.3) % 12);
        const paths = boltPaths(strikes);
        lightning
          .querySelector("[data-sky-bolt-main]")
          ?.setAttribute("d", paths.main);
        lightning
          .querySelector("[data-sky-bolt-branch]")
          ?.setAttribute("d", paths.branch);
      }
      const age = time - strikeAt;
      const flash =
        age < 0 || age > 0.48
          ? 0
          : age < 0.09
            ? 0.68
            : age < 0.18
              ? 0.17
              : age < 0.28
                ? 0.42
                : 0.42 * (1 - (age - 0.28) / 0.2);
      lightning.style.setProperty("--lightning-opacity", flash.toFixed(3));
      glow.style.setProperty("--lightning-glow", (flash * 0.35).toFixed(3));
      section.dataset.weatherTime = time.toFixed(2);
      section.dataset.skyFrame = String(++frames);
      renderTotal += performance.now() - start;
      if (frames % 60 === 0)
        section.dataset.skyRenderMs = (renderTotal / frames).toFixed(2);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      rain.clear();
      water?.clear();
      lightning.style.setProperty("--lightning-opacity", "0");
      glow.style.setProperty("--lightning-glow", "0");
      section.dataset.skyRunning = "false";
    };
  }, [quality, ready, ref, running]);

  return { running, phase, inspectionAvailable, inspectionInteractive };
}
