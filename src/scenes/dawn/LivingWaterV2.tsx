import { useEffect, useRef } from "react";
import styles from "./Dawn.module.scss";

import { WIDTH, HEIGHT, canvas, prepareWaterMasks } from "./waterMasks";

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
    void prepareWaterMasks()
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
