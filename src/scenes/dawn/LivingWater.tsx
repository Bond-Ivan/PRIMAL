import { useEffect, useRef } from "react";
import styles from "./Dawn.module.scss";

const WIDTH = 836;
const HEIGHT = 471;
const SOURCE_SCALE = 0.5;

type Point = readonly [number, number];
type Polygon = readonly Point[];

// Coordinates refer to the unmodified 1672×941 panorama. The polygons keep
// the moving texture local; source luminance further excludes dark rock.
const waterfallAreas: Polygon[] = [
  [
    [620, 370],
    [690, 370],
    [742, 443],
    [747, 535],
    [604, 535],
    [602, 445],
  ],
  [
    [574, 554],
    [785, 554],
    [820, 650],
    [784, 739],
    [566, 741],
    [550, 654],
  ],
  [
    [1430, 475],
    [1628, 470],
    [1642, 610],
    [1402, 615],
  ],
];

const riverAreas: Polygon[] = [
  [
    [865, 592],
    [1080, 610],
    [1390, 663],
    [1425, 735],
    [1260, 793],
    [925, 725],
  ],
  [
    [212, 752],
    [655, 748],
    [1025, 773],
    [1450, 817],
    [1510, 941],
    [130, 941],
  ],
];

const newCanvas = () => {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  return canvas;
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ramp = (value: number, start: number, end: number) =>
  clamp((value - start) / (end - start));

function createMask(
  source: CanvasRenderingContext2D,
  polygons: Polygon[],
  kind: "falls" | "river",
) {
  const shape = newCanvas();
  const shapeContext = shape.getContext("2d", { willReadFrequently: true })!;
  shapeContext.fillStyle = "white";
  for (const polygon of polygons) {
    shapeContext.beginPath();
    polygon.forEach(([x, y], index) => {
      if (index === 0) shapeContext.moveTo(x * SOURCE_SCALE, y * SOURCE_SCALE);
      else shapeContext.lineTo(x * SOURCE_SCALE, y * SOURCE_SCALE);
    });
    shapeContext.closePath();
    shapeContext.fill();
  }
  const sourcePixels = source.getImageData(0, 0, WIDTH, HEIGHT).data;
  const regionPixels = shapeContext.getImageData(0, 0, WIDTH, HEIGHT).data;
  const mask = newCanvas();
  const maskContext = mask.getContext("2d")!;
  const image = maskContext.createImageData(WIDTH, HEIGHT);
  let covered = 0;
  for (let index = 0; index < image.data.length; index += 4) {
    const region = regionPixels[index + 3];
    if (!region) continue;
    const red = sourcePixels[index];
    const green = sourcePixels[index + 1];
    const blue = sourcePixels[index + 2];
    const lightness = red * 0.24 + green * 0.64 + blue * 0.12;
    const chroma = Math.max(red, green, blue) - Math.min(red, green, blue);
    const brightness =
      kind === "falls"
        ? ramp(lightness, 48, 132) * (1 - 0.35 * ramp(chroma, 45, 110))
        : ramp(lightness, 42, 128);
    image.data[index] = 255;
    image.data[index + 1] = 255;
    image.data[index + 2] = 255;
    image.data[index + 3] = Math.round(
      region * brightness * (kind === "falls" ? 0.85 : 0.65),
    );
    if (image.data[index + 3] > 20) covered++;
  }
  maskContext.putImageData(image, 0, 0);
  return { canvas: mask, covered };
}

function drawMaskedTexture(
  target: CanvasRenderingContext2D,
  texture: HTMLCanvasElement,
  mask: HTMLCanvasElement,
  offset: number,
  span: number,
  axis: "x" | "y",
  highlight: (context: CanvasRenderingContext2D) => void,
) {
  target.clearRect(0, 0, WIDTH, HEIGHT);
  const blend = offset / span;
  target.globalAlpha = 1 - blend;
  target.drawImage(
    texture,
    axis === "x" ? offset : 0,
    axis === "y" ? offset : 0,
  );
  target.globalAlpha = blend;
  target.drawImage(
    texture,
    axis === "x" ? offset - span : 0,
    axis === "y" ? offset - span : 0,
  );
  target.globalAlpha = 1;
  highlight(target);
  target.globalCompositeOperation = "destination-in";
  target.drawImage(mask, 0, 0);
  target.globalCompositeOperation = "source-over";
}

export function LivingWater({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    canvas.dataset.ambientActive = String(active);
    if (!active) {
      context.clearRect(0, 0, WIDTH, HEIGHT);
      return;
    }

    const parent = canvas.parentElement!;
    const image = parent.querySelector<HTMLImageElement>("img")!;
    let frame = 0;
    let count = 0;
    let previous = 0;
    let observer: ResizeObserver | undefined;
    let disposed = false;

    const start = async () => {
      if (disposed || !image.naturalWidth) return;
      try {
        await image.decode();
      } catch {
        return;
      }
      if (disposed) return;
      const source = newCanvas();
      const sourceContext = source.getContext("2d", {
        willReadFrequently: true,
      })!;
      sourceContext.drawImage(image, 0, 0, WIDTH, HEIGHT);
      let falls = createMask(sourceContext, waterfallAreas, "falls");
      let river = createMask(sourceContext, riverAreas, "river");
      // WebKit can briefly expose an image with dimensions before its WebP
      // pixels are ready for Canvas. Recover from the untouched source PNG.
      if (falls.covered < 1000 || river.covered < 1000) {
        const original = new Image();
        original.src = image.src;
        try {
          await original.decode();
          if (disposed) return;
          sourceContext.clearRect(0, 0, WIDTH, HEIGHT);
          sourceContext.drawImage(original, 0, 0, WIDTH, HEIGHT);
          falls = createMask(sourceContext, waterfallAreas, "falls");
          river = createMask(sourceContext, riverAreas, "river");
        } catch {
          // The panorama itself remains visible if this optional effect fails.
        }
      }
      canvas.dataset.waterfallPixels = String(falls.covered);
      canvas.dataset.riverPixels = String(river.covered);
      const effect = newCanvas();
      const effectContext = effect.getContext("2d")!;
      const surface = newCanvas();
      const surfaceContext = surface.getContext("2d")!;

      const align = () => {
        const boxWidth = parent.clientWidth;
        const boxHeight = parent.clientHeight;
        const scale = Math.max(
          boxWidth / image.naturalWidth,
          boxHeight / image.naturalHeight,
        );
        const drawnWidth = image.naturalWidth * scale;
        const drawnHeight = image.naturalHeight * scale;
        const [rawX, rawY] = getComputedStyle(image).objectPosition.split(" ");
        const positionX = rawX?.endsWith("%") ? parseFloat(rawX) / 100 : 0.5;
        const positionY = rawY?.endsWith("%") ? parseFloat(rawY) / 100 : 0.5;
        canvas.style.width = `${drawnWidth}px`;
        canvas.style.height = `${drawnHeight}px`;
        canvas.style.left = `${(boxWidth - drawnWidth) * positionX}px`;
        canvas.style.top = `${(boxHeight - drawnHeight) * positionY}px`;
      };
      align();
      observer = new ResizeObserver(align);
      observer.observe(parent);

      const draw = (time: number) => {
        frame = requestAnimationFrame(draw);
        const mobile = window.innerWidth <= 700;
        if (time - previous < (mobile ? 50 : 33)) return;
        previous = time;
        count++;
        if (count % 5 === 0) canvas.dataset.ambientFrames = String(count);
        const seconds = time / 1000;
        const light = 0.5 + 0.5 * Math.sin(seconds * 0.55);
        context.clearRect(0, 0, WIDTH, HEIGHT);

        const fallOffset = (seconds * 15) % 24;
        drawMaskedTexture(
          effectContext,
          source,
          falls.canvas,
          fallOffset,
          24,
          "y",
          (target) => {
            target.lineWidth = 0.7;
            for (const [
              regionIndex,
              [startX, startY, areaWidth, areaHeight],
            ] of [
              [0, [300, 185, 74, 83]],
              [1, [276, 275, 133, 98]],
              [2, [700, 235, 120, 74]],
            ] as const) {
              for (let index = 0; index < 18; index++) {
                const x =
                  startX + ((index * 41 + regionIndex * 13) % areaWidth);
                const y =
                  startY +
                  ((index * 29 + seconds * (10 + (index % 4))) % areaHeight);
                target.strokeStyle = `rgba(232,244,239,${0.1 + (index % 3) * 0.035})`;
                target.beginPath();
                target.moveTo(x, y);
                target.lineTo(x + 0.4, y + 7 + (index % 5));
                target.stroke();
              }
            }
          },
        );
        context.globalAlpha = mobile ? 0.42 : 0.58;
        context.drawImage(effect, 0, 0);

        const riverOffset = (seconds * 4.2) % 12;
        drawMaskedTexture(
          effectContext,
          source,
          river.canvas,
          riverOffset,
          12,
          "x",
          (target) => {
            target.lineWidth = 0.7;
            for (let index = 0; index < 75; index++) {
              const x = (index * 97 + seconds * (2 + (index % 4))) % WIDTH;
              const y = 295 + ((index * 43) % 175);
              target.strokeStyle = `rgba(255,221,157,${(0.05 + (index % 4) * 0.017) * (0.7 + 0.3 * light)})`;
              target.beginPath();
              target.moveTo(x, y);
              target.lineTo(x + 4 + (index % 7), y - 0.5);
              target.stroke();
            }
          },
        );
        context.globalAlpha = mobile ? 0.25 : 0.34;
        context.drawImage(effect, 0, 0);
        context.globalAlpha = 1;

        surfaceContext.clearRect(0, 0, WIDTH, HEIGHT);
        surfaceContext.lineCap = "round";
        for (let index = 0; index < 22; index++) {
          const x = 90 + ((index * 113 + seconds * 11) % 655);
          const y = 320 + ((index * 47 + seconds * 3) % 140);
          const length = 10 + (index % 5) * 5;
          const pulse = 0.28 + 0.18 * Math.sin(seconds * 1.2 + index) ** 2;
          surfaceContext.strokeStyle = `rgba(245,232,194,${pulse})`;
          surfaceContext.lineWidth = index % 5 === 0 ? 1.7 : 1.15;
          surfaceContext.beginPath();
          surfaceContext.moveTo(x - length / 2, y);
          surfaceContext.quadraticCurveTo(
            x,
            y - 1.2 + Math.sin(seconds + index) * 0.8,
            x + length / 2,
            y + 0.4,
          );
          surfaceContext.stroke();
        }
        for (const [index, x, y] of [
          [0, 530, 357],
          [1, 310, 432],
          [2, 635, 430],
        ] as const) {
          const age = (seconds * 0.28 + index * 0.34) % 1;
          const radius = 3 + age * 22;
          surfaceContext.strokeStyle = `rgba(245,232,198,${0.48 * Math.sqrt(1 - age)})`;
          surfaceContext.lineWidth = 1.35 - age * 0.3;
          surfaceContext.beginPath();
          surfaceContext.ellipse(x, y, radius, radius * 0.2, 0, 0.2, 2.8);
          surfaceContext.stroke();
          surfaceContext.beginPath();
          surfaceContext.ellipse(x, y, radius, radius * 0.2, 0, 3.4, 5.5);
          surfaceContext.stroke();
        }
        surfaceContext.globalCompositeOperation = "destination-in";
        surfaceContext.drawImage(river.canvas, 0, 0);
        surfaceContext.globalCompositeOperation = "source-over";
        context.globalAlpha = mobile ? 0.72 : 0.82;
        context.drawImage(surface, 0, 0);
        context.globalAlpha = 1;

        for (const [x, y, radius] of [
          [340, 265, 27],
          [346, 370, 40],
          [770, 306, 25],
        ]) {
          const drift = Math.sin(seconds * 0.35 + x) * 3;
          const mist = context.createRadialGradient(
            x + drift,
            y,
            1,
            x + drift,
            y,
            radius,
          );
          mist.addColorStop(0, `rgba(208,222,211,${0.06 + 0.02 * light})`);
          mist.addColorStop(1, "rgba(208,222,211,0)");
          context.fillStyle = mist;
          context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
          for (let index = 0; index < 9; index++) {
            const travel = (seconds * (7 + (index % 3)) + index * 7) % 27;
            const sprayX = x + ((index * 19) % 31) - 15;
            context.beginPath();
            context.arc(
              sprayX + Math.sin(seconds + index) * 2,
              y + 5 - travel,
              0.45 + (index % 3) * 0.25,
              0,
              Math.PI * 2,
            );
            context.fillStyle = `rgba(228,237,222,${0.045 * (1 - travel / 27)})`;
            context.fill();
          }
        }
        const sunX = 600;
        const sunY = 91;
        const sun = context.createRadialGradient(
          sunX,
          sunY,
          2,
          sunX,
          sunY,
          115,
        );
        sun.addColorStop(0, `rgba(255,229,167,${0.09 + 0.04 * light})`);
        sun.addColorStop(0.4, `rgba(244,185,101,${0.035 + 0.02 * light})`);
        sun.addColorStop(1, "rgba(244,185,101,0)");
        context.fillStyle = sun;
        context.fillRect(sunX - 115, sunY - 115, 230, 230);
        context.beginPath();
        context.arc(540, 114, 7, 0, Math.PI * 2);
        context.fillStyle = `rgba(245,202,133,${0.012 + 0.006 * light})`;
        context.fill();
      };
      frame = requestAnimationFrame(draw);
    };

    if (image.complete && image.naturalWidth) void start();
    else image.addEventListener("load", start, { once: true });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      image.removeEventListener("load", start);
      observer?.disconnect();
      context.clearRect(0, 0, WIDTH, HEIGHT);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      className={styles.waterCanvas}
      width={WIDTH}
      height={HEIGHT}
      aria-hidden="true"
      data-ambient-active="false"
    />
  );
}
