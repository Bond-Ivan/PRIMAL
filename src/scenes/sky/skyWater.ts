const maskUrl = (index: number) =>
  `/assets-optimized/scene-03/masks/waterfall-${String(index).padStart(2, "0")}.png`;

interface Waterfall {
  mask: HTMLCanvasElement;
  box: { x: number; y: number; width: number; height: number };
  speed: number;
  span: number;
  index: number;
}

const loadImage = async (src: string) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

const makeCanvas = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** Draws only within the ten source-coordinate waterfall masks. */
export async function createWaterRenderer(
  canvas: HTMLCanvasElement,
  cliffImage: HTMLImageElement,
  quality: "full" | "light",
) {
  const width = quality === "full" ? 1086 : 724;
  const height = Math.round((width * 724) / 2172);
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  const source = makeCanvas(width, height);
  const sourceContext = source.getContext("2d", { willReadFrequently: true })!;
  sourceContext.drawImage(cliffImage, 0, 0, width, height);
  const sourcePixels = sourceContext.getImageData(0, 0, width, height).data;
  const masks = await Promise.all(
    Array.from({ length: 10 }, (_, index) => loadImage(maskUrl(index + 1))),
  );
  const combinedImage = await loadImage(
    "/assets-optimized/scene-03/masks/waterfalls-combined.png",
  );
  if (
    combinedImage.naturalWidth !== 2172 ||
    combinedImage.naturalHeight !== 724
  )
    throw new Error("Combined waterfall mask has wrong dimensions");
  const combinedMask = makeCanvas(width, height);
  const combinedContext = combinedMask.getContext("2d", {
    willReadFrequently: true,
  })!;
  combinedContext.drawImage(combinedImage, 0, 0, width, height);
  const combinedPixels = combinedContext.getImageData(0, 0, width, height);
  for (let offset = 0; offset < combinedPixels.data.length; offset += 4) {
    combinedPixels.data[offset + 3] = combinedPixels.data[offset];
    combinedPixels.data[offset] = 255;
    combinedPixels.data[offset + 1] = 255;
    combinedPixels.data[offset + 2] = 255;
  }
  combinedContext.putImageData(combinedPixels, 0, 0);
  const waterfalls: Waterfall[] = masks.map((image, index) => {
    if (image.naturalWidth !== 2172 || image.naturalHeight !== 724)
      throw new Error(`Waterfall mask ${index + 1} has wrong dimensions`);
    const mask = makeCanvas(width, height);
    const maskContext = mask.getContext("2d", { willReadFrequently: true })!;
    maskContext.drawImage(image, 0, 0, width, height);
    const pixels = maskContext.getImageData(0, 0, width, height);
    let left = width;
    let right = 0;
    let top = height;
    let bottom = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const offset = (y * width + x) * 4;
        const raw = pixels.data[offset];
        if (raw > 24) {
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
        const red = sourcePixels[offset];
        const green = sourcePixels[offset + 1];
        const blue = sourcePixels[offset + 2];
        const light = red * 0.24 + green * 0.64 + blue * 0.12;
        const waterWeight = 0.2 + 0.8 * clamp((light - 52) / 95);
        pixels.data[offset] = 255;
        pixels.data[offset + 1] = 255;
        pixels.data[offset + 2] = 255;
        pixels.data[offset + 3] = Math.round(
          raw * waterWeight * (sourcePixels[offset + 3] / 255),
        );
      }
    }
    maskContext.putImageData(pixels, 0, 0);
    return {
      mask,
      box: {
        x: left,
        y: top,
        width: right - left + 1,
        height: bottom - top + 1,
      },
      speed: (index === 5 ? 30 : 17 + (index % 4) * 4) * (width / 1086),
      span: (62 + (index % 3) * 18) * (width / 1086),
      index,
    };
  });
  const buffer = makeCanvas(width, height);
  const bufferContext = buffer.getContext("2d")!;
  canvas.dataset.maskCount = String(waterfalls.length);
  canvas.dataset.combinedMask = "true";
  canvas.dataset.waterReady = "true";
  let frames = 0;

  const draw = (time: number, wind: number) => {
    context.clearRect(0, 0, width, height);
    for (const fall of waterfalls) {
      const { mask, box, speed, span, index } = fall;
      const phase = (((time * speed + index * 17) % span) + span) % span;
      bufferContext.clearRect(0, 0, width, height);
      bufferContext.globalAlpha = 1 - phase / span;
      bufferContext.drawImage(source, 0, phase);
      bufferContext.globalAlpha = phase / span;
      bufferContext.drawImage(source, 0, phase - span);
      bufferContext.globalAlpha = 1;
      const threads = Math.max(3, Math.round(box.width / 7));
      for (let thread = 0; thread < threads; thread++) {
        const fraction = (thread + 0.45) / threads;
        const x =
          box.x +
          box.width * fraction +
          Math.sin(time * 1.3 + thread * 3.1) * 1.4;
        const y =
          box.y +
          ((time * speed * (0.8 + (thread % 4) * 0.09) + thread * 29) %
            box.height);
        const length = Math.min(box.height * 0.28, 10 + (thread % 4) * 6);
        const gradient = bufferContext.createLinearGradient(
          x,
          y,
          x + wind * 3,
          y + length,
        );
        gradient.addColorStop(0, "#d9f2ff00");
        gradient.addColorStop(0.45, "#e8f7ff80");
        gradient.addColorStop(1, "#e8f7ff00");
        bufferContext.strokeStyle = gradient;
        bufferContext.lineWidth = 0.6 + (thread % 3) * 0.42;
        bufferContext.beginPath();
        bufferContext.moveTo(x, y);
        bufferContext.bezierCurveTo(
          x + wind * 2,
          y + length * 0.34,
          x - 1,
          y + length * 0.7,
          x + wind * 3,
          y + length,
        );
        bufferContext.stroke();
      }
      bufferContext.globalCompositeOperation = "destination-in";
      bufferContext.drawImage(mask, 0, 0);
      bufferContext.globalCompositeOperation = "source-over";
      context.globalAlpha = index === 5 ? 0.76 : 0.62;
      context.drawImage(buffer, 0, 0);
      context.globalAlpha = 1;
    }

    context.globalCompositeOperation = "destination-in";
    context.drawImage(combinedMask, 0, 0);
    context.globalCompositeOperation = "source-over";

    for (const fall of waterfalls.filter((item) =>
      [2, 4, 5].includes(item.index),
    )) {
      const { box, index } = fall;
      const x =
        box.x + box.width * 0.5 + Math.sin(time * 0.4 + index) * 4 + wind * 3;
      const y = box.y + box.height * 0.95;
      const radius = Math.max(12, box.width * 0.9);
      const mist = context.createRadialGradient(x, y, 1, x, y, radius);
      mist.addColorStop(0, "#d7e9f465");
      mist.addColorStop(0.45, "#c7dce52d");
      mist.addColorStop(1, "#c7dce500");
      context.fillStyle = mist;
      context.beginPath();
      context.ellipse(x, y, radius, radius * 0.44, 0, 0, Math.PI * 2);
      context.fill();
      for (let particle = 0; particle < 8; particle++) {
        const seed = particle * 2.7 + index * 11;
        const phase = (time * (0.22 + particle * 0.011) + seed) % 1;
        context.fillStyle = `rgba(225,244,255,${((1 - phase) * 0.22).toFixed(3)})`;
        context.beginPath();
        context.arc(
          x + (particle - 4) * 4 + wind * phase * 8,
          y - phase * 13,
          0.35 + (particle % 3) * 0.15,
          0,
          Math.PI * 2,
        );
        context.fill();
      }
    }
    canvas.dataset.waterFrame = String(++frames);
    canvas.dataset.waterTime = time.toFixed(2);
  };

  const clear = () => context.clearRect(0, 0, width, height);
  return { draw, clear, waterfalls };
}
