import { createOceanSurface } from "./oceanSurface";

/** One clock drives the ocean surface and two pooled depth groups. */
export interface OceanEnvironment {
  draw(
    seconds: number,
    quality: "full" | "light",
    pointerX: number,
    pointerY: number,
  ): void;
  dispose(): void;
}

interface Mote {
  x: number;
  y: number;
  speed: number;
  radius: number;
  depth: number;
  phase: number;
}

const fract = (value: number) => value - Math.floor(value);
const seed = (index: number, salt: number) =>
  fract(Math.sin(index * 127.1 + salt * 311.7) * 43758.5453);

const motes: Mote[] = Array.from({ length: 52 }, (_, index) => ({
  x: seed(index, 1),
  y: seed(index, 2),
  speed: 0.0018 + seed(index, 3) * 0.0048,
  radius: 0.45 + seed(index, 4) * 0.85,
  depth: index % 3,
  phase: seed(index, 5) * Math.PI * 2,
}));

const bubbles: Mote[] = Array.from({ length: 8 }, (_, index) => ({
  x: seed(index, 9),
  y: seed(index, 10),
  speed: 0.009 + seed(index, 11) * 0.006,
  radius: 1.2 + seed(index, 12) * 1.7,
  depth: index % 2,
  phase: seed(index, 13) * Math.PI * 2,
}));

export function createOceanEnvironment(
  surface: HTMLCanvasElement,
  atmosphere: HTMLCanvasElement,
  sourceImage: HTMLImageElement,
): OceanEnvironment {
  const surfaceEffect = createOceanSurface(surface, sourceImage);
  const atmosphereContext = atmosphere.getContext("2d", { alpha: true });
  if (!atmosphereContext) throw new Error("Ocean Canvas 2D is unavailable");
  let frames = 0;
  let lastWidth = 0;
  let lastHeight = 0;
  let lastQuality: "full" | "light" = "full";

  function draw(
    seconds: number,
    quality: "full" | "light",
    pointerX: number,
    pointerY: number,
  ) {
    if (!sourceImage.complete || sourceImage.naturalWidth === 0) return;
    const width = atmosphere.clientWidth;
    const height = atmosphere.clientHeight;
    if (!width || !height) return;
    if (
      width !== lastWidth ||
      height !== lastHeight ||
      quality !== lastQuality
    ) {
      lastWidth = width;
      lastHeight = height;
      lastQuality = quality;
      const ratio = Math.min(
        devicePixelRatio || 1,
        quality === "light" ? 0.75 : 1.5,
        (quality === "light" ? 900 : 1600) / width,
      );
      atmosphere.width = Math.max(1, Math.round(width * ratio));
      atmosphere.height = Math.max(1, Math.round(height * ratio));
      atmosphereContext!.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    surfaceEffect.draw(seconds, quality);
    atmosphereContext!.clearRect(0, 0, width, height);
    const count = quality === "light" ? 18 : motes.length;
    for (let index = 0; index < count; index++) {
      const mote = motes[index];
      const depth = (mote.depth + 1) / 3;
      const x =
        fract(mote.x + seconds * mote.speed) * width + pointerX * depth * 10;
      const y =
        fract(mote.y - seconds * mote.speed * 0.24) * height +
        pointerY * depth * 7 +
        Math.sin(seconds * 0.36 + mote.phase) * 2;
      const sun = Math.max(0, 1 - Math.abs(x / width - 0.35) * 1.4);
      atmosphereContext!.beginPath();
      atmosphereContext!.arc(x, y, mote.radius * depth, 0, Math.PI * 2);
      atmosphereContext!.fillStyle = `rgba(203,229,218,${(0.045 + sun * 0.09) * depth})`;
      atmosphereContext!.fill();
    }
    const bubbleCount = quality === "light" ? 3 : bubbles.length;
    for (let index = 0; index < bubbleCount; index++) {
      const bubble = bubbles[index];
      const x =
        (0.06 + bubble.x * 0.88) * width +
        Math.sin(seconds * 0.4 + bubble.phase) * 7 +
        pointerX * 6;
      const y = fract(bubble.y - seconds * bubble.speed) * height;
      atmosphereContext!.beginPath();
      atmosphereContext!.arc(x, y, bubble.radius, 0, Math.PI * 2);
      atmosphereContext!.strokeStyle = "rgba(174,222,228,0.16)";
      atmosphereContext!.lineWidth = 0.7;
      atmosphereContext!.stroke();
    }
    surface.dataset.surfaceFrame = String(++frames);
    atmosphere.dataset.atmosphereFrame = String(frames);
    atmosphere.dataset.atmosphereMotes = String(count);
    atmosphere.dataset.atmosphereBubbles = String(bubbleCount);
  }

  return {
    draw,
    dispose() {
      surfaceEffect.dispose();
      atmosphereContext.clearRect(0, 0, atmosphere.width, atmosphere.height);
      atmosphere.width = atmosphere.height = 0;
    },
  };
}
