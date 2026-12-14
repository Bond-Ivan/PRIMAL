import type { FieldNoteContent } from "./content";

export type ImageGeometry = {
  rect: Pick<DOMRect, "left" | "top" | "width" | "height">;
  naturalWidth: number;
  naturalHeight: number;
  objectPositionX?: number;
};

export function projectAnchor(
  anchor: FieldNoteContent["anchor"],
  image: ImageGeometry,
) {
  const { rect, naturalWidth, naturalHeight } = image;
  if (anchor.image === "hero") {
    return {
      x: rect.left + rect.width * anchor.x,
      y: rect.top + rect.height * anchor.y,
    };
  }
  const scale = Math.max(
    rect.width / naturalWidth,
    rect.height / naturalHeight,
  );
  const width = naturalWidth * scale;
  const height = naturalHeight * scale;
  return {
    x:
      rect.left +
      (rect.width - width) * (image.objectPositionX ?? 0.54) +
      width * anchor.x,
    y: rect.top + (rect.height - height) * 0.5 + height * anchor.y,
  };
}
