import { useEffect, useRef, useState, type RefObject } from "react";
import styles from "./Forest.module.scss";

export function DiscoveryLens({
  viewportRef,
  active,
  enabled,
  onToggle,
}: {
  viewportRef: RefObject<HTMLDivElement | null>;
  active: boolean;
  enabled: boolean;
  onToggle: () => void;
}) {
  const lensRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [imageSource, setImageSource] = useState("");
  useEffect(() => {
    if (!enabled || !active) return;
    const viewport = viewportRef.current;
    const lens = lensRef.current;
    const image = imageRef.current;
    if (!viewport || !lens || !image) return;
    let frame = 0;
    let x = viewport.clientWidth * 0.5;
    let y = viewport.clientHeight * 0.52;
    const zoom = 1.65;
    const draw = () => {
      const base = viewport.querySelector<HTMLImageElement>(
        "[data-forest-panorama] img",
      );
      if (!base) return;
      const viewportRect = viewport.getBoundingClientRect();
      const rect = base.getBoundingClientRect();
      const diameter = lens.offsetWidth;
      x = Math.max(
        diameter / 2,
        Math.min(viewportRect.width - diameter / 2, x),
      );
      y = Math.max(
        diameter / 2,
        Math.min(viewportRect.height - diameter / 2, y),
      );
      lens.style.transform = `translate3d(${x - diameter / 2}px, ${y - diameter / 2}px, 0)`;
      image.style.width = `${rect.width * zoom}px`;
      image.style.height = `${rect.height * zoom}px`;
      image.style.left = `${(rect.left - viewportRect.left - x) * zoom + diameter / 2}px`;
      image.style.top = `${(rect.top - viewportRect.top - y) * zoom + diameter / 2}px`;
      image.style.objectFit = getComputedStyle(base).objectFit;
      image.style.objectPosition = getComputedStyle(base).objectPosition;
      if (image.src !== base.currentSrc) image.src = base.currentSrc;
      frame = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      const rect = viewport.getBoundingClientRect();
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
    };
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") onToggle();
      const step = event.shiftKey ? 48 : 20;
      if (event.key === "ArrowLeft") x -= step;
      else if (event.key === "ArrowRight") x += step;
      else if (event.key === "ArrowUp") y -= step;
      else if (event.key === "ArrowDown") y += step;
      else return;
      event.preventDefault();
    };
    const base = viewport.querySelector<HTMLImageElement>(
      "[data-forest-panorama] img",
    );
    setImageSource(base?.currentSrc || base?.src || "");
    viewport.addEventListener("pointermove", move);
    window.addEventListener("keydown", keys);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("pointermove", move);
      window.removeEventListener("keydown", keys);
    };
  }, [active, enabled, onToggle, viewportRef]);
  if (!enabled || !active) return null;
  return (
    <div
      ref={lensRef}
      className={styles.lens}
      aria-hidden="true"
      data-discovery-lens
    >
      <img ref={imageRef} src={imageSource} alt="" />
      <span className={styles.lensCrosshair} />
    </div>
  );
}
