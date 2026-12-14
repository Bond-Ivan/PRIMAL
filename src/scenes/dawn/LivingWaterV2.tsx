import { useEffect, useRef } from "react";
import styles from "./Dawn.module.scss";

const X = 448;
const Y = 490;
const WIDTH = 480;
const HEIGHT = 284;
const FRAME_WIDTH = 1672;
const FRAME_HEIGHT = 941;

function canvas(width = WIDTH, height = HEIGHT) {
  const node = document.createElement("canvas");
  node.width = width;
  node.height = height;
  return node;
}

async function image(name: string) {
  const load = async (extension: "webp" | "png") => {
    const node = new Image();
    node.decoding = "async";
    node.src =
      extension === "webp"
        ? `/assets-optimized/scene-01/${name}.webp`
        : `/scene-01/${name}.png`;
    await node.decode();
    return node;
  };
  try {
    return await load("webp");
  } catch {
    return load("png");
  }
}

function cropMask(source: HTMLImageElement) {
  const output = canvas();
  const context = output.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(source, -X, -Y, FRAME_WIDTH, FRAME_HEIGHT);
  const pixels = context.getImageData(0, 0, WIDTH, HEIGHT);
  let clear = 0;
  for (let index = 3; index < pixels.data.length; index += 4) {
    if (pixels.data[index] < 8) clear++;
  }
  if (clear < WIDTH * HEIGHT * 0.01) {
    for (let index = 0; index < pixels.data.length; index += 4) {
      pixels.data[index + 3] = Math.round(
        pixels.data[index] * 0.21 +
          pixels.data[index + 1] * 0.72 +
          pixels.data[index + 2] * 0.07,
      );
    }
    context.putImageData(pixels, 0, 0);
  }
  return output;
}

let maskPromise: Promise<[HTMLCanvasElement, HTMLCanvasElement]> | undefined;
function masks() {
  maskPromise ??= Promise.all([
    image("s01-waterfall-flow-mask"),
    image("s01-waterfall-mist-mask"),
  ])
    .then(
      ([flow, spray]) =>
        [cropMask(flow), cropMask(spray)] as [
          HTMLCanvasElement,
          HTMLCanvasElement,
        ],
    )
    .catch((error: unknown) => {
      maskPromise = undefined;
      throw error;
    });
  return maskPromise!;
}

export function LivingWaterV2({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const output = ref.current;
    const context = output?.getContext("2d");
    if (!output || !context) return;
    output.dataset.ambientActive = String(active);
    context.clearRect(0, 0, WIDTH, HEIGHT);
    if (!active) return;
    let disposed = false;
    let frame = 0;
    let previous = 0;
    let count = 0;
    const buffer = canvas();
    const paint = buffer.getContext("2d")!;
    void masks()
      .then(([flowMask, sprayMask]) => {
        if (disposed) return;
        const visiblePixels = (mask: HTMLCanvasElement) => {
          const pixels = mask
            .getContext("2d", { willReadFrequently: true })!
            .getImageData(0, 0, WIDTH, HEIGHT).data;
          let count = 0;
          for (let index = 3; index < pixels.length; index += 4) {
            if (pixels[index] > 20) count++;
          }
          return count;
        };
        output.dataset.flowPixels = String(visiblePixels(flowMask));
        output.dataset.sprayPixels = String(visiblePixels(sprayMask));
        const draw = (time: number) => {
          frame = requestAnimationFrame(draw);
          if (time - previous < (window.innerWidth <= 700 ? 50 : 33)) return;
          previous = time;
          const seconds = time / 1000;
          context.clearRect(0, 0, WIDTH, HEIGHT);
          paint.clearRect(0, 0, WIDTH, HEIGHT);
          paint.globalCompositeOperation = "source-over";
          for (let index = 0; index < 175; index++) {
            const x = (index * 137.41) % WIDTH;
            const speed = 55 + (index % 3) * 39;
            const y = ((index * 71.37 + seconds * speed) % (HEIGHT + 58)) - 44;
            const length = 8 + (index % 7) * 5;
            const gradient = paint.createLinearGradient(x, y, x, y + length);
            const alpha = 0.1 + (index % 5) * 0.027;
            gradient.addColorStop(0, "rgba(255,248,231,0)");
            gradient.addColorStop(0.62, `rgba(255,248,231,${alpha})`);
            gradient.addColorStop(1, "rgba(255,248,231,0)");
            paint.fillStyle = gradient;
            paint.fillRect(x, y, 0.9 + (index % 3) * 0.65, length);
          }
          paint.globalCompositeOperation = "destination-in";
          paint.drawImage(flowMask, 0, 0);
          paint.globalCompositeOperation = "source-over";
          context.globalAlpha = 0.66;
          context.drawImage(buffer, 0, 0);
          paint.clearRect(0, 0, WIDTH, HEIGHT);
          for (let index = 0; index < 44; index++) {
            const x =
              (index * 117.13 + Math.sin(seconds * 0.61 + index) * 4) % WIDTH;
            const y =
              (index * 57.91 - seconds * (7 + (index % 3) * 2)) % HEIGHT;
            const radius = 5 + (index % 7) * 3;
            const gradient = paint.createRadialGradient(x, y, 0, x, y, radius);
            gradient.addColorStop(0, "rgba(238,240,232,.22)");
            gradient.addColorStop(1, "rgba(238,240,232,0)");
            paint.fillStyle = gradient;
            paint.fillRect(x - radius, y - radius, radius * 2, radius * 2);
          }
          paint.globalCompositeOperation = "destination-in";
          paint.drawImage(sprayMask, 0, 0);
          paint.globalCompositeOperation = "source-over";
          context.globalAlpha = 0.42 + 0.05 * Math.sin(seconds * 1.32);
          context.drawImage(buffer, 0, 0);
          context.globalAlpha = 1;
          count++;
          if (count % 5 === 0) output.dataset.ambientFrames = String(count);
        };
        frame = requestAnimationFrame(draw);
      })
      .catch(() => {
        if (!disposed) output.dataset.ambientError = "mask-load";
      });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      context.clearRect(0, 0, WIDTH, HEIGHT);
    };
  }, [active]);
  return (
    <canvas
      ref={ref}
      className={styles.waterV2}
      width={WIDTH}
      height={HEIGHT}
      aria-hidden="true"
      data-ambient-active="false"
    />
  );
}
