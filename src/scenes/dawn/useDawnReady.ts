import { useEffect, useState, type RefObject } from "react";
import { prepareWaterMasks } from "./waterMasks";

async function decodeLayer(image: HTMLImageElement, signal: AbortSignal) {
  try {
    await image.decode();
  } catch (error) {
    if (signal.aborted) return;
    const source = image.parentElement?.querySelector("source");
    if (source && source.media !== "not all") {
      // A broken preferred source wins over img.src until it is disabled.
      source.media = "not all";
      try {
        await image.decode();
        return;
      } catch {
        if (signal.aborted) return;
      }
    }
    const fallback = image.dataset.fallback;
    if (!fallback || image.getAttribute("src") === fallback) throw error;
    image.src = fallback;
    await image.decode();
  }
}

export function useDawnReady(
  stage: RefObject<HTMLDivElement | null>,
  animated: boolean,
) {
  const [phase, setPhase] = useState<
    "loading" | "painting" | "ready" | "failed"
  >("loading");

  useEffect(() => {
    if (phase !== "loading" || !stage.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    // Decode the actual mounted elements, including the selected mobile variants.
    const layers = Array.from(stage.current.querySelectorAll("img"), (image) =>
      decodeLayer(image, signal),
    );
    void Promise.all([...layers, animated && prepareWaterMasks()]).then(
      () => {
        if (!signal.aborted) setPhase("painting");
      },
      () => {
        if (!signal.aborted) setPhase("failed");
      },
    );
    return () => controller.abort();
  }, [stage, animated, phase]);

  useEffect(() => {
    if (phase !== "painting") return;
    // Let the canvas and the camera commit their first frame under the cover.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setPhase("ready"));
    });
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  return phase;
}
