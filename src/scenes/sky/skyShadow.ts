import type { SkyFlightSample } from "./skyFlight";

const load = async (url: string) => {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
};

export async function createSkyShadow(
  canvas: HTMLCanvasElement,
  cliffImage: HTMLImageElement,
  rigCanvas: HTMLCanvasElement,
  body: HTMLImageElement,
  quality: "full" | "light",
) {
  const sourceWidth = quality === "light" ? 543 : 724;
  const sourceHeight = Math.round((sourceWidth * 724) / 2172);
  canvas.width = sourceWidth;
  canvas.height = sourceHeight;
  const context = canvas.getContext("2d")!;
  const receiving = document.createElement("canvas");
  receiving.width = sourceWidth;
  receiving.height = sourceHeight;
  const mask = receiving.getContext("2d", { willReadFrequently: true })!;
  const [waterfall, staticShadow] = await Promise.all([
    load("/assets-optimized/scene-03/masks/waterfalls-combined.png"),
    load("/assets-optimized/scene-03/s03-pterosaur-shadow.png"),
  ]);
  const waterCanvas = document.createElement("canvas");
  waterCanvas.width = sourceWidth;
  waterCanvas.height = sourceHeight;
  const waterContext = waterCanvas.getContext("2d", {
    willReadFrequently: true,
  })!;
  waterContext.drawImage(waterfall, 0, 0, sourceWidth, sourceHeight);
  const water = waterContext.getImageData(0, 0, sourceWidth, sourceHeight).data;

  // Cliff image coordinates: natural terraces and dry rock faces only.
  mask.save();
  mask.scale(sourceWidth / 2172, sourceHeight / 724);
  mask.beginPath();
  mask.moveTo(490, 265);
  mask.lineTo(775, 155);
  mask.lineTo(1160, 205);
  mask.lineTo(1220, 468);
  mask.lineTo(1030, 580);
  mask.lineTo(610, 545);
  mask.closePath();
  mask.moveTo(1715, 190);
  mask.lineTo(2110, 135);
  mask.lineTo(2140, 470);
  mask.lineTo(1850, 555);
  mask.closePath();
  mask.fill();
  mask.restore();
  mask.globalCompositeOperation = "destination-in";
  mask.drawImage(cliffImage, 0, 0, sourceWidth, sourceHeight);
  const pixels = mask.getImageData(0, 0, sourceWidth, sourceHeight);
  for (let i = 0; i < pixels.data.length; i += 4) {
    pixels.data[i + 3] = Math.round(pixels.data[i + 3] * (1 - water[i] / 255));
  }
  mask.globalCompositeOperation = "source-over";
  mask.putImageData(pixels, 0, 0);

  const silhouette = document.createElement("canvas");
  silhouette.width = 256;
  silhouette.height = 208;
  const silhouetteContext = silhouette.getContext("2d")!;
  let frame = 0;
  return {
    draw(sample: SkyFlightSample, ready: boolean) {
      context.clearRect(0, 0, sourceWidth, sourceHeight);
      if (!sample.shadowOpacity) return;
      if (frame++ % (quality === "light" ? 3 : 2) === 0) {
        silhouetteContext.clearRect(0, 0, 256, 208);
        if (ready) {
          silhouetteContext.drawImage(rigCanvas, 0, 0, 256, 208);
          silhouetteContext.drawImage(
            body,
            0,
            (520 / 1764) * 208,
            256,
            (724 / 1764) * 208,
          );
        } else silhouetteContext.drawImage(staticShadow, 0, 0, 256, 208);
        silhouetteContext.globalCompositeOperation = "source-in";
        silhouetteContext.fillStyle = "#071016";
        silhouetteContext.fillRect(0, 0, 256, 208);
        silhouetteContext.globalCompositeOperation = "source-over";
      }
      context.save();
      context.globalAlpha = sample.shadowOpacity;
      context.filter = `blur(${(2 + (1 - sample.depth) * 4).toFixed(1)}px)`;
      context.translate(
        sourceWidth * (0.45 + (sample.x - 0.5) * 0.48),
        sourceHeight * (0.49 + (sample.y - 0.45) * 0.28),
      );
      context.rotate(-0.12 + (sample.roll * Math.PI) / 360);
      const width = sourceWidth * (0.31 + sample.scale * 0.09);
      context.drawImage(
        silhouette,
        -width / 2,
        -width * 0.12,
        width,
        width * 0.24,
      );
      context.restore();
      context.globalCompositeOperation = "destination-in";
      context.drawImage(receiving, 0, 0);
      context.globalCompositeOperation = "source-over";
      canvas.dataset.shadowFrame = String(frame);
      canvas.dataset.shadowOpacity = sample.shadowOpacity.toFixed(3);
      canvas.dataset.shadowMask = "cliff-rock-minus-water";
      canvas.dataset.shadowSource = ready ? "rig" : "static-fallback";
    },
    clear() {
      context.clearRect(0, 0, sourceWidth, sourceHeight);
      canvas.dataset.shadowOpacity = "0";
    },
  };
}
