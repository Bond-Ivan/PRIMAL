type AlphaMask = { width: number; height: number; alpha: Uint8ClampedArray };
const cache = new WeakMap<HTMLImageElement, AlphaMask>();

function maskFor(image: HTMLImageElement): AlphaMask | null {
  const saved = cache.get(image);
  if (saved) return saved;
  if (!image.complete || !image.naturalWidth) return null;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth / 8));
  canvas.height = Math.max(1, Math.round(image.naturalHeight / 8));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  try {
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const rgba = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const alpha = new Uint8ClampedArray(canvas.width * canvas.height);
    for (let i = 0; i < alpha.length; i++) alpha[i] = rgba[i * 4 + 3];
    const mask = { width: canvas.width, height: canvas.height, alpha };
    cache.set(image, mask);
    return mask;
  } catch {
    return null;
  }
}

export function isOpaqueAt(
  image: HTMLImageElement,
  screenX: number,
  screenY: number,
) {
  const mask = maskFor(image);
  if (!mask) return false;
  const rect = image.getBoundingClientRect();
  const style = getComputedStyle(image);
  const scale =
    style.objectFit === "cover"
      ? Math.max(
          rect.width / image.naturalWidth,
          rect.height / image.naturalHeight,
        )
      : Math.min(
          rect.width / image.naturalWidth,
          rect.height / image.naturalHeight,
        );
  const contentWidth = image.naturalWidth * scale;
  const contentHeight = image.naturalHeight * scale;
  const parts = style.objectPosition.split(" ");
  const positionX = parseFloat(parts[0]) / 100;
  const positionY = parseFloat(parts[1]) / 100;
  const left =
    rect.left +
    (rect.width - contentWidth) *
      (Number.isFinite(positionX) ? positionX : 0.5);
  const top =
    rect.top +
    (rect.height - contentHeight) *
      (Number.isFinite(positionY) ? positionY : 0.5);
  const u = (screenX - left) / contentWidth;
  const v = (screenY - top) / contentHeight;
  if (u < 0 || u >= 1 || v < 0 || v >= 1) return false;
  const ix = Math.min(mask.width - 1, Math.floor(u * mask.width));
  const iy = Math.min(mask.height - 1, Math.floor(v * mask.height));
  return mask.alpha[iy * mask.width + ix] > 220;
}
