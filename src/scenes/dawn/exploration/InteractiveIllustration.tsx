import { useEffect, useRef } from "react";
import type { NoteId } from "./content";
import { noteArtwork } from "./assets";
import styles from "./Exploration.module.scss";

export function InteractiveIllustration({
  noteId,
  category,
  motionDisabled,
}: {
  noteId: NoteId;
  category: string;
  motionDisabled: boolean;
}) {
  const frameRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const compositeRef = useRef<HTMLDivElement>(null);
  const artwork = noteArtwork[noteId];
  const depthComposite =
    noteId === "s04-ancient-fish" || noteId === "s04-riverbed";
  const anatomyDetail = [
    "s04-horns",
    "s04-frill",
    "s04-beak",
    "s04-eyes",
    "s04-skull-jaws",
    "s04-teeth",
    "s04-armor",
  ].includes(noteId);

  useEffect(() => {
    const frame = frameRef.current;
    const image =
      noteId === "s04-ecosystem" || depthComposite || anatomyDetail
        ? compositeRef.current
        : imageRef.current;
    if (
      !frame ||
      !image ||
      noteId === "s05-scale" ||
      motionDisabled ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(max-width: 700px)").matches
    )
      return;

    // Keep translation and scale in one transform. Independent GSAP transform
    // tweens can overwrite each other's scale while the pointer is moving.
    const current = { x: 0, y: 0, scale: 1 };
    const target = { x: 0, y: 0, scale: 1 };
    let frameId = 0;
    let previous = 0;
    const render = (time: number) => {
      const delta = previous ? Math.min(time - previous, 64) : 16;
      previous = time;
      const blend = 1 - Math.exp(-delta / 170);
      current.x += (target.x - current.x) * blend;
      current.y += (target.y - current.y) * blend;
      current.scale += (target.scale - current.scale) * blend;
      image.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) scale(${current.scale})`;
      if (
        Math.abs(target.x - current.x) > 0.01 ||
        Math.abs(target.y - current.y) > 0.01 ||
        Math.abs(target.scale - current.scale) > 0.0001
      ) {
        frameId = requestAnimationFrame(render);
      } else {
        frameId = 0;
        previous = 0;
      }
    };
    const start = () => {
      if (!frameId) frameId = requestAnimationFrame(render);
    };
    const enter = () => {
      target.scale = 1.12;
      start();
    };
    const move = (event: PointerEvent) => {
      target.scale = 1.12;
      const bounds = frame.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
      target.x = -x * 10;
      target.y = -y * 8;
      start();
    };
    const leave = () => {
      target.x = 0;
      target.y = 0;
      target.scale = 1;
      start();
    };
    frame.addEventListener("pointerenter", enter);
    frame.addEventListener("pointermove", move);
    frame.addEventListener("pointerleave", leave);
    return () => {
      frame.removeEventListener("pointerenter", enter);
      frame.removeEventListener("pointermove", move);
      frame.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frameId);
      image.style.transform = "";
    };
  }, [anatomyDetail, depthComposite, motionDisabled, noteId]);

  return (
    <figure
      ref={frameRef}
      className={styles.noteArtwork}
      data-note-artwork={noteId}
      data-reveal
    >
      {anatomyDetail ? (
        <div
          ref={compositeRef}
          className={styles.detailArtwork}
          role="img"
          aria-label={artwork.alt}
          style={{ backgroundImage: `url("${artwork.full}")` }}
        />
      ) : depthComposite ? (
        <div ref={compositeRef} className={styles.compositeArtwork}>
          <img
            src="/assets-optimized/scene-04/underwater-depth/clean-water-base.png"
            alt=""
            decoding="async"
          />
          <img src={artwork.full} alt={artwork.alt} decoding="async" />
        </div>
      ) : noteId === "s04-ecosystem" ? (
        <div ref={compositeRef} className={styles.compositeArtwork}>
          <img
            src="/assets-optimized/scene-04/s04-split-above-water-plate.webp"
            alt=""
            decoding="async"
          />
          <img src={artwork.original} alt={artwork.alt} decoding="async" />
        </div>
      ) : (
        <picture key={noteId}>
          <source
            type={artwork.full.endsWith(".png") ? "image/png" : "image/webp"}
            srcSet={`${artwork.medium} 960w, ${artwork.full} 1672w`}
            sizes="(max-width: 700px) 90vw, 48rem"
          />
          <img
            ref={imageRef}
            src={artwork.original}
            alt={artwork.alt}
            decoding="async"
          />
        </picture>
      )}
      <figcaption>
        {category.toUpperCase()} /{" "}
        {noteId.startsWith("s03-") ||
        noteId.startsWith("s04-") ||
        noteId.startsWith("s05-") ||
        noteId.startsWith("s06-")
          ? "CRETACEOUS FIELD RECORD"
          : "JURASSIC FIELD RECORD"}
      </figcaption>
    </figure>
  );
}
