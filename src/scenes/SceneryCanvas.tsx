import { useLayoutEffect, useRef } from "react";

type Plane = readonly [
  selector: string,
  blend?: GlobalCompositeOperation,
  crop?: "bottom",
];

// Keep each plane's camera, pointer and scroll transforms as the source of
// geometry. Present their pixels together, bounded by the visible frame even
// when a zoomed plane is much larger than the screen on a Retina display.
export function SceneryCanvas({
  planes,
  moving,
  zIndex = 1,
}: {
  planes: readonly Plane[];
  moving: boolean;
  zIndex?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const parent = canvas.parentElement!;
    const context = canvas.getContext("2d");
    if (!context) return;
    const touch = matchMedia("(pointer: coarse)").matches;
    const sources = planes.map(([selector, blend = "source-over", crop]) => ({
      image: parent.querySelector<HTMLImageElement>(selector)!,
      blend,
      crop,
    }));
    if (sources.some(({ image }) => !image)) return;
    let frame = 0;
    let previous = "";
    const restore = () => {
      canvas.style.visibility = "hidden";
      for (const { image } of sources) image.style.removeProperty("visibility");
      previous = "";
    };
    const paint = () => {
      frame = 0;
      if (moving) frame = requestAnimationFrame(paint);
      if (context.isContextLost?.()) return;
      if (sources.some(({ image }) => !image.complete || !image.naturalWidth))
        return;
      const box = canvas.getBoundingClientRect();
      if (
        !box.width ||
        !box.height ||
        box.bottom <= 0 ||
        box.top >= innerHeight
      )
        return;
      const ratio = Math.min(
        touch ? Math.min(devicePixelRatio, 1.5) : devicePixelRatio,
        2048 / Math.max(box.width, box.height),
      );
      const w = Math.round(box.width * ratio),
        h = Math.round(box.height * ratio);
      const positions = sources.map(({ image }) => {
        const r = image.getBoundingClientRect();
        return [r.left - box.left, r.top - box.top, r.width, r.height] as const;
      });
      const key = [w, h, ...positions.flat()].join(",");
      if (key === previous) return;
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      context.setTransform(w / box.width, 0, 0, h / box.height, 0, 0);
      context.clearRect(0, 0, box.width, box.height);
      sources.forEach(({ image, blend, crop }, i) => {
        context.globalCompositeOperation = blend;
        const [x, y, width, height] = positions[i];
        // Mobile riverbed artwork is cropped to the bottom center.
        if (
          crop === "bottom" &&
          getComputedStyle(image).objectFit === "cover"
        ) {
          const scale = Math.max(
            width / image.naturalWidth,
            height / image.naturalHeight,
          );
          const sw = width / scale;
          const sh = height / scale;
          context.drawImage(
            image,
            (image.naturalWidth - sw) / 2,
            image.naturalHeight - sh,
            sw,
            sh,
            x,
            y,
            width,
            height,
          );
        } else {
          context.drawImage(image, x, y, width, height);
        }
      });
      if (!previous) {
        for (const { image } of sources) image.style.visibility = "hidden";
        canvas.style.visibility = "visible";
      }
      previous = key;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    for (const { image } of sources) image.addEventListener("load", schedule);
    canvas.addEventListener("contextlost", restore);
    canvas.addEventListener("contextrestored", schedule);
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule);

    paint();
    return () => {
      cancelAnimationFrame(frame);
      for (const { image } of sources)
        image.removeEventListener("load", schedule);
      canvas.removeEventListener("contextlost", restore);
      canvas.removeEventListener("contextrestored", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule);
      restore();
    };
  }, [planes, moving]);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-scenery
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex,
        visibility: "hidden",
      }}
    />
  );
}
