import { useEffect, useRef } from "react";
import styles from "./Forest.module.scss";

const W = 836;
const H = 471;
type Point = readonly [number, number];
type Polygon = readonly Point[];
export type ForestWaterPhase =
  "entrance" | "footprints" | "clearing" | "stream";
const regions: Record<ForestWaterPhase, Polygon[]> = {
  entrance: [
    [
      [1120, 627],
      [1235, 623],
      [1300, 665],
      [1190, 688],
      [1100, 662],
    ],
    [
      [1050, 695],
      [1320, 682],
      [1470, 731],
      [1390, 779],
      [1110, 758],
      [1020, 733],
    ],
    [
      [1030, 759],
      [1295, 756],
      [1320, 808],
      [1220, 852],
      [1060, 850],
      [950, 798],
    ],
    [
      [910, 857],
      [1240, 860],
      [1310, 941],
      [790, 941],
    ],
  ],
  footprints: [
    [
      [150, 815],
      [340, 768],
      [515, 796],
      [540, 941],
      [95, 941],
    ],
    [
      [1000, 572],
      [1140, 533],
      [1430, 557],
      [1490, 642],
      [1360, 675],
      [1015, 650],
    ],
  ],
  clearing: [
    [
      [715, 754],
      [1080, 748],
      [1200, 780],
      [1140, 820],
      [990, 827],
      [725, 795],
    ],
    [
      [665, 814],
      [790, 817],
      [824, 941],
      [610, 941],
    ],
    [
      [1000, 870],
      [1330, 875],
      [1380, 941],
      [965, 941],
    ],
  ],
  stream: [
    [
      [450, 401],
      [600, 391],
      [750, 411],
      [860, 398],
      [960, 428],
      [920, 506],
      [800, 496],
      [700, 543],
      [450, 538],
    ],
    [
      [300, 544],
      [870, 534],
      [925, 604],
      [1000, 704],
      [845, 790],
      [240, 774],
      [105, 654],
    ],
    [
      [80, 799],
      [470, 781],
      [840, 826],
      [1180, 900],
      [1280, 941],
      [0, 941],
    ],
  ],
};
const occluders: Partial<Record<ForestWaterPhase, Polygon[]>> = {
  entrance: [
    [
      [1105, 799],
      [1215, 797],
      [1255, 900],
      [1080, 913],
    ],
    [
      [1290, 748],
      [1672, 741],
      [1672, 941],
      [1320, 941],
      [1250, 852],
    ],
  ],
  clearing: [
    [
      [790, 825],
      [1050, 825],
      [1130, 941],
      [760, 941],
    ],
    [
      [1170, 730],
      [1490, 740],
      [1672, 920],
      [1330, 920],
      [1130, 800],
    ],
  ],
};
const surfaceMotion: Record<
  ForestWaterPhase,
  {
    bounds: readonly [number, number, number, number];
    glints: number;
    speed: number;
    ripples: readonly Point[];
  }
> = {
  entrance: {
    bounds: [500, 315, 185, 155],
    glints: 8,
    speed: 13,
    ripples: [
      [565, 370],
      [610, 425],
    ],
  },
  footprints: {
    bounds: [505, 270, 240, 65],
    glints: 9,
    speed: 8,
    ripples: [
      [600, 298],
      [690, 309],
      [150, 427],
    ],
  },
  clearing: {
    bounds: [345, 375, 345, 95],
    glints: 11,
    speed: 7,
    ripples: [
      [455, 395],
      [605, 440],
    ],
  },
  stream: {
    bounds: [90, 205, 560, 260],
    glints: 24,
    speed: 19,
    ripples: [
      [380, 325],
      [525, 425],
    ],
  },
};

function makeCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  return canvas;
}

export function ForestWater({
  phase,
  active,
}: {
  phase: ForestWaterPhase;
  active: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    canvas.dataset.waterActive = String(active);
    if (!active) {
      context.clearRect(0, 0, W, H);
      return;
    }
    const parent = canvas.parentElement;
    const image = parent?.querySelector<HTMLImageElement>(
      "[data-forest-panorama] img",
    );
    if (!parent || !image) return;
    let disposed = false;
    let frame = 0;
    let last = 0;
    let count = 0;
    let observer: ResizeObserver | undefined;
    const start = async () => {
      try {
        await image.decode();
      } catch {
        return;
      }
      if (disposed) return;
      const source = makeCanvas();
      const sourceContext = source.getContext("2d")!;
      sourceContext.drawImage(image, 0, 0, W, H);
      const mask = makeCanvas();
      const maskContext = mask.getContext("2d")!;
      maskContext.filter = "blur(8px)";
      maskContext.fillStyle = "#fff";
      for (const polygon of regions[phase]) {
        maskContext.beginPath();
        polygon.forEach(([x, y], index) => {
          if (index === 0) maskContext.moveTo(x / 2, y / 2);
          else maskContext.lineTo(x / 2, y / 2);
        });
        maskContext.closePath();
        maskContext.fill();
      }
      maskContext.globalCompositeOperation = "destination-out";
      maskContext.filter = "blur(4px)";
      for (const polygon of occluders[phase] ?? []) {
        maskContext.beginPath();
        polygon.forEach(([x, y], index) => {
          if (index === 0) maskContext.moveTo(x / 2, y / 2);
          else maskContext.lineTo(x / 2, y / 2);
        });
        maskContext.closePath();
        maskContext.fill();
      }
      maskContext.globalCompositeOperation = "source-over";
      maskContext.filter = "none";
      const effect = makeCanvas();
      const effectContext = effect.getContext("2d")!;
      const align = () => {
        const scale = Math.max(
          parent.clientWidth / image.naturalWidth,
          parent.clientHeight / image.naturalHeight,
        );
        const width = image.naturalWidth * scale;
        const height = image.naturalHeight * scale;
        const [px, py] = getComputedStyle(image).objectPosition.split(" ");
        const x = px?.endsWith("%") ? parseFloat(px) / 100 : 0.5;
        const y = py?.endsWith("%") ? parseFloat(py) / 100 : 0.5;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        canvas.style.left = `${(parent.clientWidth - width) * x}px`;
        canvas.style.top = `${(parent.clientHeight - height) * y}px`;
      };
      observer = new ResizeObserver(align);
      observer.observe(parent);
      align();
      const draw = (now: number) => {
        frame = requestAnimationFrame(draw);
        if (now - last < (window.innerWidth <= 700 ? 50 : 33)) return;
        last = now;
        const t = now / 1000;
        effectContext.clearRect(0, 0, W, H);
        const flowing = phase === "stream" || phase === "entrance";
        effectContext.globalAlpha = flowing ? 0.78 : 0.82;
        const stripHeight = window.innerWidth <= 700 ? 3 : 1;
        for (let y = 0; y < H; y += stripHeight) {
          const shift =
            (flowing ? 4.6 : 4.2) *
              Math.sin(y * 0.075 + t * (flowing ? 2.2 : 1.7)) +
            (flowing ? 1.8 : 1.5) *
              Math.sin(y * 0.19 - t * (flowing ? 1.6 : 1.3));
          const rise = Math.sin(y * 0.045 + t * (flowing ? 1.8 : 1.35)) * 1.5;
          effectContext.drawImage(
            source,
            0,
            y + rise,
            W,
            stripHeight,
            shift,
            y,
            W,
            stripHeight,
          );
        }
        effectContext.globalAlpha = 1;
        const motion = surfaceMotion[phase];
        const [left, top, width, height] = motion.bounds;
        effectContext.lineCap = "round";
        effectContext.shadowColor = "rgba(240,246,224,0.26)";
        effectContext.shadowBlur = 3;
        for (let i = 0; i < motion.glints; i++) {
          const travel = t * motion.speed;
          const x = left + ((i * 137 + travel) % width);
          const y = top + ((i * 53 + (flowing ? travel * 0.45 : 0)) % height);
          const pulse = 0.35 + 0.26 * Math.sin(t * 1.2 + i * 1.7) ** 2;
          const length = flowing ? 10 + (i % 5) * 4 : 6 + (i % 4) * 2;
          effectContext.strokeStyle = `rgba(240,246,225,${pulse})`;
          effectContext.lineWidth = i % 5 === 0 ? 1.7 : 1.25;
          effectContext.beginPath();
          effectContext.moveTo(x - length / 2, y);
          effectContext.quadraticCurveTo(
            x,
            y - 1.2 + Math.sin(t * 1.6 + i) * 0.9,
            x + length / 2,
            y + 0.4,
          );
          effectContext.stroke();
        }
        effectContext.shadowBlur = 0;
        motion.ripples.forEach(([x, y], index) => {
          for (let ring = 0; ring < (flowing ? 1 : 2); ring++) {
            const age = (t * 0.4 + index * 0.32 + ring * 0.5) % 1;
            const radius = 2 + age * 29;
            const fade = Math.sqrt(1 - age);
            const start = 0.18 + index * 0.22;
            effectContext.strokeStyle = `rgba(20,44,43,${0.42 * fade})`;
            effectContext.lineWidth = 2.1 - age * 0.4;
            effectContext.beginPath();
            effectContext.ellipse(
              x,
              y + 0.8,
              radius,
              radius * 0.22,
              0,
              start,
              start + 2.5,
            );
            effectContext.stroke();
            effectContext.strokeStyle = `rgba(240,247,229,${0.8 * fade})`;
            effectContext.lineWidth = 1.25 - age * 0.25;
            effectContext.beginPath();
            effectContext.ellipse(
              x,
              y - 0.6,
              radius,
              radius * 0.22,
              0,
              start,
              start + 2.5,
            );
            effectContext.stroke();
          }
        });
        effectContext.globalCompositeOperation = "destination-in";
        effectContext.drawImage(mask, 0, 0);
        effectContext.globalCompositeOperation = "source-over";
        context.clearRect(0, 0, W, H);
        context.drawImage(effect, 0, 0);
        count++;
        if (count % 5 === 0) canvas.dataset.waterFrames = String(count);
      };
      frame = requestAnimationFrame(draw);
    };
    void start();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      context.clearRect(0, 0, W, H);
    };
  }, [active, phase]);
  return (
    <canvas
      ref={canvasRef}
      className={styles.forestWater}
      width={W}
      height={H}
      data-forest-water={phase}
      aria-hidden="true"
    />
  );
}
