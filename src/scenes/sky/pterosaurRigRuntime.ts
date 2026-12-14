import {
  CYCLE_SECONDS,
  WINGBEAT_AMPLITUDE,
  sampleFlight,
  staticFlight,
  type FlightState,
} from "./pterosaurAnimator";
import { meshIndices, wingVertices } from "./pterosaurMesh";
import { BODY_POINTS, wings, type WingSide } from "./pterosaurRigConfig";
import { createRigRenderer, type RigRenderer } from "./pterosaurRenderer";

type Pose = "AUTO" | "GLIDE" | "UP" | "DOWN";
type Side = WingSide | "both";

interface LabSettings {
  paused: boolean;
  pose: Pose;
  phase: number | null;
  speed: number;
  side: Side;
  points: boolean;
  mesh: boolean;
  outline: boolean;
  master: boolean;
}

const defaults: LabSettings = {
  paused: false,
  pose: "AUTO",
  phase: null,
  speed: 1,
  side: "both",
  points: false,
  mesh: false,
  outline: false,
  master: false,
};

export interface PterosaurController {
  render(
    time: number,
    progress: number,
    quality: "full" | "light",
    scripted?: { deflection: number; weight: number } | null,
    inspection?: boolean,
  ): void;
  static(progress: number): void;
  setFlightState(state: FlightState | null): void;
  silhouette(): HTMLCanvasElement;
  dispose(): void;
}

function debugSvg(
  svg: SVGSVGElement,
  deflection: number,
  settings: LabSettings,
  renderer: RigRenderer,
) {
  if (!settings.points && !settings.mesh) {
    svg.replaceChildren();
    return;
  }
  const lines: string[] = [];
  const circles: string[] = [];
  const indices = meshIndices();
  for (const side of ["left", "right"] as const) {
    if (settings.side !== "both" && settings.side !== side) continue;
    if (settings.mesh) {
      const vertices = wingVertices(side, deflection);
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i] * 4;
        const b = indices[i + 1] * 4;
        const c = indices[i + 2] * 4;
        lines.push(
          `M${vertices[a]},${vertices[a + 1]}L${vertices[b]},${vertices[b + 1]}L${vertices[c]},${vertices[c + 1]}Z`,
        );
      }
    }
    if (settings.points) {
      for (const [name, source] of Object.entries(wings[side])) {
        if (!["shoulder", "elbow", "wrist", "tip"].includes(name)) continue;
        const point = renderer.point(
          side,
          source as { x: number; y: number },
          deflection,
        );
        circles.push(
          `<circle cx="${point.x}" cy="${point.y}" r="9" fill="#f8c66f"/><text x="${point.x + 12}" y="${point.y - 12}" fill="white" font-size="27">${side} ${name}</text>`,
        );
      }
    }
  }
  if (settings.points)
    for (const [name, point] of Object.entries(BODY_POINTS))
      circles.push(
        `<circle cx="${point.x}" cy="${point.y}" r="7" fill="#7ee7e1"/><text x="${point.x + 12}" y="${point.y - 12}" fill="white" font-size="27">${name}</text>`,
      );
  svg.innerHTML = `<path d="${lines.join(" ")}" fill="none" stroke="#70e6ff" stroke-width="1.5" opacity=".5"/>${circles.join("")}`;
}

export async function mountPterosaurRig(
  section: HTMLElement,
  quality: "full" | "light",
): Promise<PterosaurController> {
  const root = section.querySelector<HTMLElement>("[data-ptero-rig]")!;
  const canvas = root.querySelector<HTMLCanvasElement>("[data-ptero-mesh]")!;
  const body = root.querySelector<HTMLImageElement>("[data-ptero-body]")!;
  const motion = root.querySelector<HTMLElement>("[data-ptero-motion]")!;
  const debug = root.querySelector<SVGSVGElement>("[data-ptero-debug]")!;
  const renderer = await createRigRenderer(canvas);
  const settings = { ...defaults };
  let flightOverride: FlightState | null = null;
  let lastTime = 0;
  let lastProgress = 0;
  let lastQuality = quality;
  let heldTime = 0;
  let lastDeflection = 0;
  let frames = 0;
  let renderTotal = 0;
  let inspectionBlend = 0;
  let previousDrawTime = 0;

  const draw = (
    time: number,
    progress: number,
    currentQuality: "full" | "light",
    frozen: boolean,
    scripted?: { deflection: number; weight: number } | null,
    inspection = false,
  ) => {
    const start = performance.now();
    lastProgress = progress;
    lastQuality = currentQuality;
    renderer.resize(currentQuality);
    lastTime = time;
    const clock = settings.paused ? heldTime : time * settings.speed;
    const sample = frozen ? staticFlight() : sampleFlight(clock);
    let deflection = sample.deflection;
    if (scripted && !frozen)
      deflection =
        deflection * (1 - scripted.weight) +
        scripted.deflection * scripted.weight;
    if (settings.phase !== null)
      deflection = sampleFlight(settings.phase * CYCLE_SECONDS).deflection;
    if (settings.pose === "GLIDE") deflection = 0;
    if (settings.pose === "UP") deflection = WINGBEAT_AMPLITUDE;
    if (settings.pose === "DOWN") deflection = -WINGBEAT_AMPLITUDE;
    if (flightOverride === "GLIDING") deflection = 0;
    if (flightOverride === "UPSTROKE") deflection = WINGBEAT_AMPLITUDE;
    if (flightOverride === "DOWNSTROKE") deflection = -WINGBEAT_AMPLITUDE;
    const dt = previousDrawTime
      ? Math.max(0, Math.min(0.08, time - previousDrawTime))
      : 0;
    previousDrawTime = time;
    inspectionBlend +=
      ((inspection ? 1 : 0) - inspectionBlend) * Math.min(1, dt * 2.4);
    deflection *= 1 - inspectionBlend;
    const near = Math.max(0, Math.min(1, (progress - 0.9) / 0.08));
    const settle = near * near * (3 - 2 * near);
    lastDeflection = deflection;
    renderer.draw(deflection, settings.side);
    motion.style.setProperty(
      "--ptero-bob",
      `${(frozen ? 0 : (sample.bob - deflection * 3) * (1 - inspectionBlend) * (1 - settle)).toFixed(2)}px`,
    );
    motion.style.setProperty(
      "--ptero-roll",
      `${(frozen ? 0 : (sample.bodyRoll + sample.bodyPitch * 0.25 + (flightOverride === "BANKING" ? 5 : 0)) * (1 - settle)).toFixed(2)}deg`,
    );
    root.dataset.rigReady = "true";
    root.dataset.rigState = frozen
      ? "GLIDING"
      : (flightOverride ?? sample.state);
    root.dataset.rigTime = clock.toFixed(2);
    root.dataset.rigDeflection = deflection.toFixed(4);
    root.dataset.rigFrame = String(++frames);
    root.dataset.rigMaster = String(settings.master);
    root.dataset.rigOutline = String(settings.outline);
    root.dataset.rigDebug = String(settings.points || settings.mesh);
    if (settings.points || settings.mesh)
      debugSvg(debug, deflection, settings, renderer);
    else if (debug.childNodes.length) debug.replaceChildren();
    renderTotal += performance.now() - start;
    if (frames % 60 === 0)
      root.dataset.rigRenderMs = (renderTotal / frames).toFixed(2);
  };

  const lab = {
    configure(update: Partial<LabSettings>) {
      if (update.paused === true && !settings.paused)
        heldTime = lastTime * settings.speed;
      Object.assign(settings, update);
      settings.speed = Math.max(0.2, Math.min(4, settings.speed));
      if (settings.phase !== null)
        settings.phase = Math.max(0, Math.min(1, settings.phase));
      draw(lastTime, lastProgress, lastQuality, false);
    },
    snapshot: () => ({
      ...settings,
      deflection: lastDeflection,
      frame: frames,
    }),
    setFlightState: (state: FlightState | null) => {
      flightOverride = state;
    },
    silhouette: () => renderer.silhouette(body),
  };
  if (import.meta.env.DEV)
    (
      window as Window & { __PRIMAL_RIG_LAB__?: typeof lab }
    ).__PRIMAL_RIG_LAB__ = lab;

  draw(0, 0, quality, true);
  return {
    render: (time, progress, currentQuality, scripted, inspection) =>
      draw(time, progress, currentQuality, false, scripted, inspection),
    static: (progress) => draw(0, progress, lastQuality, true),
    setFlightState: lab.setFlightState,
    silhouette: lab.silhouette,
    dispose() {
      renderer.dispose();
      if (import.meta.env.DEV)
        delete (window as Window & { __PRIMAL_RIG_LAB__?: typeof lab })
          .__PRIMAL_RIG_LAB__;
    },
  };
}
