import { RIVER_ASSET_ROOT } from "./riverConfig";
import { splitSource } from "./splitComposition";

const root = RIVER_ASSET_ROOT;
const sourceWidth = splitSource.width;
const sourceHeight = splitSource.height;
const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

function image(name: string, extension: "webp" | "png") {
  const element = new Image();
  element.src = `${root}/s04-${name}.${extension}`;
  return element.decode().then(() => element);
}

function canvas2d(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Split-level Canvas 2D is unavailable");
  return { canvas, context };
}

function registerMasks(
  under: HTMLImageElement,
  mask: HTMLImageElement,
  band: HTMLImageElement,
  caustics: HTMLImageElement,
) {
  const source = canvas2d(sourceWidth, sourceHeight);
  source.context.drawImage(under, 0, 0);
  const alpha = source.context.getImageData(
    0,
    0,
    sourceWidth,
    sourceHeight,
  ).data;
  source.context.clearRect(0, 0, sourceWidth, sourceHeight);
  source.context.drawImage(mask, 0, 0);
  const underwater = source.context.getImageData(
    0,
    0,
    sourceWidth,
    sourceHeight,
  ).data;
  source.context.clearRect(0, 0, sourceWidth, sourceHeight);
  source.context.drawImage(band, 0, 0);
  const bandPixels = source.context.getImageData(
    0,
    0,
    sourceWidth,
    sourceHeight,
  ).data;
  const boundary = new Float32Array(sourceWidth);
  const highlights = new Float32Array(sourceWidth);
  for (let x = 0; x < sourceWidth; x++) {
    let alphaTop = sourceHeight;
    let maskTop = sourceHeight;
    for (let y = 350; y < 670; y++) {
      const index = (y * sourceWidth + x) * 4;
      if (alphaTop === sourceHeight && alpha[index + 3] > 24) alphaTop = y;
      if (maskTop === sourceHeight && underwater[index] > 128) maskTop = y;
      if (alphaTop !== sourceHeight && maskTop !== sourceHeight) break;
    }
    boundary[x] = Math.max(alphaTop, maskTop) + 3;
    const index = (Math.round(boundary[x]) * sourceWidth + x) * 4;
    highlights[x] = bandPixels[index] / 255;
  }
  source.context.clearRect(0, 0, sourceWidth, sourceHeight);
  source.context.drawImage(caustics, 0, 0);
  const data = source.context.getImageData(0, 0, sourceWidth, sourceHeight);
  for (let i = 0; i < data.data.length; i += 4) {
    const intensity = data.data[i];
    data.data[i] = 255;
    data.data[i + 1] = 255;
    data.data[i + 2] = 255;
    data.data[i + 3] = intensity;
  }
  source.context.putImageData(data, 0, 0);
  return { boundary, highlights, causticsAlpha: source.canvas };
}

export type SplitFrame = {
  time: number;
  quality: "full" | "light";
  motion: boolean;
  scale: number;
  offsetY: number;
  aboveY: number;
  aboveX: number;
  underX: number;
  pointerX: number;
  pointerY: number;
  depth: number;
};

export async function createSplitWaterRuntime(
  canvas: HTMLCanvasElement,
  underwaterWindow?: HTMLDivElement,
) {
  const [above, under, mask, band, caustics] = await Promise.all([
    image("split-level-clean-prototype", "webp"),
    image("split-underwater-clean", "webp"),
    image("split-underwater-mask", "png"),
    image("split-waterline-band", "png"),
    image("split-caustics-mask", "png"),
  ]);
  // The two DOM plates are the scene. Keep this canvas transparent so a
  // failed or delayed effect frame can never cover them with black.
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return null;
  const registered = registerMasks(under, mask, band, caustics);
  const surfaceLayer = document.createElement("canvas");
  const surfaceContext = surfaceLayer.getContext("2d");
  const causticLayer = document.createElement("canvas");
  const causticContext = causticLayer.getContext("2d");
  if (!surfaceContext || !causticContext) return null;
  let disposed = false;
  let lastDraw = -Infinity;
  let drawCount = 0;

  function draw(frame: SplitFrame) {
    if (disposed) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const limit = frame.quality === "light" ? 1080 : 1600;
    const resolution = Math.min(
      frame.quality === "light" ? 0.72 : 1,
      limit / width,
    );
    const pixelWidth = Math.max(1, Math.round(width * resolution));
    const pixelHeight = Math.max(1, Math.round(height * resolution));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      surfaceLayer.width = pixelWidth;
      surfaceLayer.height = pixelHeight;
      causticLayer.width = pixelWidth;
      causticLayer.height = pixelHeight;
    }
    const minInterval = frame.quality === "light" ? 1 / 20 : 1 / 30;
    if (frame.motion && frame.time - lastDraw < minInterval) return;
    lastDraw = frame.time;
    drawCount++;
    canvas.dataset.splitDraws = String(drawCount);
    context!.setTransform(resolution, 0, 0, resolution, 0, 0);
    context!.clearRect(0, 0, width, height);
    const scale =
      Math.max(width / sourceWidth, height / sourceHeight) * frame.scale;
    const drawWidth = sourceWidth * scale;
    const drawHeight = sourceHeight * scale;
    const left = (width - drawWidth) / 2 + frame.underX;
    const aboveLeft = (width - drawWidth) / 2 + frame.aboveX;
    const top = (height - drawHeight) / 2 + frame.offsetY;
    const aboveTop = (height - drawHeight) / 2 + frame.aboveY;
    const t = frame.motion ? frame.time : 0;
    const waterAt = (x: number) => {
      if (frame.depth >= 0.795) return -32;
      const sourceX = clamp(Math.round((x - left) / scale), 0, sourceWidth - 1);
      const waveScale = Math.min(1, width / 900);
      const openWater =
        clamp((x / width - 0.12) / 0.12, 0, 1) *
        clamp((0.9 - x / width) / 0.12, 0, 1);
      const wave = frame.motion
        ? (Math.sin(x * 0.012 + t * 1.3) * 7.2 +
            Math.sin(x * 0.041 - t * 1.9) * 3.1 +
            Math.sin(x * 0.006 + t * 0.61) * 1.8) *
          waveScale *
          openWater
        : 0;
      return top + registered.boundary[sourceX] * scale + wave;
    };
    const step = frame.quality === "light" ? 32 : 24;
    const points: Array<[number, number]> = [];
    for (let x = 0; x < width; x += step) points.push([x, waterAt(x)]);
    points.push([width, waterAt(width)]);
    const shape = `polygon(${points
      .map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`)
      .join(", ")}, ${width}px ${height}px, 0px ${height}px)`;
    underwaterWindow?.style.setProperty("clip-path", shape);
    underwaterWindow?.style.setProperty("-webkit-clip-path", shape);
    const line = new Path2D();
    line.moveTo(0, points[0][1]);
    for (const [x, y] of points.slice(1)) line.lineTo(x, y);
    line.lineTo(width, height);
    line.lineTo(0, height);
    line.closePath();
    const lineMiddle = waterAt(width / 2);

    // Repaint only the open river surface. The bank and rigid rock pixels stay
    // in the DOM plate, while narrow source strips drift with the current.
    const surfaceBand = new Path2D();
    surfaceBand.moveTo(0, points[0][1] - 104);
    for (const [x, y] of points.slice(1)) surfaceBand.lineTo(x, y - 104);
    for (const [x, y] of [...points].reverse()) surfaceBand.lineTo(x, y - 24);
    surfaceBand.closePath();
    surfaceContext!.setTransform(resolution, 0, 0, resolution, 0, 0);
    surfaceContext!.clearRect(0, 0, width, height);
    surfaceContext!.save();
    surfaceContext!.clip(surfaceBand);
    for (let y = Math.max(0, lineMiddle - 170); y < lineMiddle + 110; y += 6) {
      const drift = frame.motion
        ? Math.sin(y * 0.052 + t * 1.27) * 4.8 +
          Math.sin(t * 0.62 + y * 0.011) * 3.2
        : 0;
      surfaceContext!.save();
      surfaceContext!.beginPath();
      surfaceContext!.rect(0, y, width, 6.5);
      surfaceContext!.clip();
      surfaceContext!.drawImage(
        above,
        aboveLeft + drift,
        aboveTop,
        drawWidth,
        drawHeight,
      );
      surfaceContext!.restore();
    }
    surfaceContext!.globalCompositeOperation = "destination-in";
    const shoreFade = surfaceContext!.createLinearGradient(0, 0, width, 0);
    shoreFade.addColorStop(0, "rgba(0, 0, 0, 0)");
    shoreFade.addColorStop(0.15, "rgba(0, 0, 0, 0)");
    shoreFade.addColorStop(0.28, "rgba(0, 0, 0, 0.8)");
    shoreFade.addColorStop(0.42, "rgba(0, 0, 0, 1)");
    shoreFade.addColorStop(0.84, "rgba(0, 0, 0, 1)");
    shoreFade.addColorStop(1, "rgba(0, 0, 0, 0)");
    surfaceContext!.fillStyle = shoreFade;
    surfaceContext!.fillRect(0, 0, width, height);
    surfaceContext!.restore();
    surfaceContext!.globalCompositeOperation = "source-over";
    context!.globalAlpha = frame.motion ? 0.38 : 0;
    context!.drawImage(surfaceLayer, 0, 0, width, height);
    context!.globalAlpha = 1;

    // Trace the registered waterline with a small moving crest. The shore
    // fades out of this pass, so rocks and vegetation keep their fixed edges.
    if (frame.motion) {
      const crest = new Path2D();
      crest.moveTo(points[0][0], points[0][1]);
      for (const [x, y] of points.slice(1)) crest.lineTo(x, y);
      const shimmer = context!.createLinearGradient(0, 0, width, 0);
      shimmer.addColorStop(0.12, "rgba(233, 232, 179, 0)");
      shimmer.addColorStop(0.3, "rgba(233, 232, 179, 0.32)");
      shimmer.addColorStop(0.62, "rgba(203, 237, 199, 0.27)");
      shimmer.addColorStop(0.9, "rgba(203, 237, 199, 0)");
      context!.lineWidth = 8;
      context!.strokeStyle = "rgba(7, 52, 48, 0.24)";
      context!.stroke(crest);
      context!.lineWidth = 2.4;
      context!.strokeStyle = shimmer;
      context!.stroke(crest);
    }

    // The prototype already contains the only visible waterline. Effects stay
    // inside the water and never repaint a second underwater photograph.
    context!.save();
    context!.clip(line);
    const haze = context!.createLinearGradient(0, lineMiddle, 0, height);
    haze.addColorStop(0, "rgba(23, 112, 103, 0.035)");
    haze.addColorStop(1, `rgba(8, 44, 52, ${0.07 + frame.depth * 0.06})`);
    context!.fillStyle = haze;
    context!.fillRect(0, lineMiddle, width, height - lineMiddle);
    const ray = context!.createRadialGradient(
      width * 0.25,
      lineMiddle,
      0,
      width * 0.32 + frame.pointerX * 24,
      lineMiddle + height * 0.15,
      width * 0.55,
    );
    ray.addColorStop(
      0,
      `rgba(231, 209, 133, ${frame.motion ? 0.085 + Math.sin(t * 0.42) * 0.028 : 0.07})`,
    );
    ray.addColorStop(1, "rgba(231, 209, 133, 0)");
    context!.fillStyle = ray;
    context!.fillRect(0, lineMiddle, width, height - lineMiddle);
    for (let i = 0; i < 3; i++) {
      const origin = width * (0.19 + i * 0.1) + frame.pointerX * 13;
      const drift = frame.motion ? Math.sin(t * 0.34 + i * 1.7) * 18 : 0;
      const beam = context!.createLinearGradient(0, lineMiddle, 0, height);
      beam.addColorStop(
        0,
        `rgba(241, 222, 153, ${0.075 + (frame.motion ? Math.sin(t * 0.47 + i) * 0.022 : 0)})`,
      );
      beam.addColorStop(1, "rgba(241, 222, 153, 0)");
      context!.fillStyle = beam;
      context!.beginPath();
      context!.moveTo(origin - 10, lineMiddle);
      context!.lineTo(origin + 12, lineMiddle);
      context!.lineTo(origin + width * 0.21 + drift, height);
      context!.lineTo(origin + width * 0.08 + drift, height);
      context!.closePath();
      context!.fill();
    }

    causticContext!.setTransform(resolution, 0, 0, resolution, 0, 0);
    causticContext!.clearRect(0, 0, width, height);
    causticContext!.save();
    causticContext!.globalCompositeOperation = "screen";
    const strands = frame.quality === "light" ? 17 : 29;
    const causticFloor = Math.max(
      lineMiddle + (height - lineMiddle) * 0.55,
      height * 0.55,
    );
    causticContext!.shadowColor = "rgba(248, 229, 165, 0.5)";
    causticContext!.shadowBlur = frame.quality === "light" ? 3 : 7;
    for (let i = 0; i < strands; i++) {
      const phase = i * 2.399 + t * (i % 2 ? 0.48 : -0.39);
      const x = ((i + 0.5) / strands) * width + frame.pointerX * 27;
      const y =
        causticFloor + ((i * 0.61803398875) % 1) * (height - causticFloor);
      const span = 24 + (i % 5) * 11;
      causticContext!.beginPath();
      causticContext!.moveTo(x - span + Math.sin(phase) * 9, y);
      causticContext!.bezierCurveTo(
        x - span * 0.35 + Math.sin(phase + 1) * 13,
        y - 10,
        x + span * 0.35 + Math.sin(phase + 2) * 13,
        y + 9,
        x + span + Math.sin(phase + 3) * 8,
        y + 2,
      );
      causticContext!.strokeStyle = `rgba(244, 228, 153, ${frame.motion ? 0.16 + 0.045 * Math.sin(t * 0.72 + i) : 0.12})`;
      causticContext!.lineWidth = i % 3 === 0 ? 2.5 : 1.4;
      causticContext!.stroke();
    }
    causticContext!.restore();
    if (frame.depth < 0.795) {
      causticContext!.globalCompositeOperation = "destination-in";
      causticContext!.drawImage(
        registered.causticsAlpha,
        left,
        top,
        drawWidth,
        drawHeight,
      );
    }
    causticContext!.globalCompositeOperation = "source-over";
    context!.globalCompositeOperation = "screen";
    context!.drawImage(causticLayer, 0, 0, width, height);
    context!.globalCompositeOperation = "source-over";

    if (frame.motion) {
      const dust = frame.quality === "light" ? 20 : 38;
      for (let i = 0; i < dust; i++) {
        const seed = (i * 0.61803398875) % 1;
        const depth = i % 3;
        const x =
          ((seed + t * (0.002 + depth * 0.0012)) % 1) * width +
          frame.pointerX * (depth === 0 ? 12 : depth === 1 ? 32 : 58);
        const y =
          lineMiddle +
          ((i * 0.382 + t * (0.001 + depth * 0.0013)) % 1) *
            (height - lineMiddle);
        context!.fillStyle = `rgba(218, 232, 198, ${0.12 + depth * 0.035})`;
        context!.beginPath();
        context!.arc(x, y, depth === 2 ? 1.15 : 0.7, 0, Math.PI * 2);
        context!.fill();
      }
      const bubbles = frame.quality === "light" ? 7 : 12;
      for (let i = 0; i < bubbles; i++) {
        const cycle = (t * (0.036 + (i % 3) * 0.008) + i * 0.173) % 1;
        const x =
          width * (0.24 + ((i * 0.217) % 0.61)) +
          Math.sin(t * 0.5 + i) * 5 +
          frame.pointerX * 39;
        const y = height - cycle * (height - lineMiddle + 18);
        if (y < waterAt(x) + 9) continue;
        const radius = 1.6 + (i % 3) * 0.8;
        context!.strokeStyle = "rgba(214, 242, 226, 0.42)";
        context!.lineWidth = 1;
        context!.beginPath();
        context!.arc(x, y, radius, 0, Math.PI * 2);
        context!.stroke();
      }
    }
    context!.restore();
    canvas.dataset.splitWaterline = (waterAt(width / 2) / height).toFixed(3);
    canvas.dataset.splitTime = frame.time.toFixed(2);
    canvas.dataset.splitWaveY = waterAt(width * 0.35).toFixed(2);
    canvas.dataset.splitTextureDrift = (
      frame.motion ? Math.sin(t * 1.27) * 4.8 : 0
    ).toFixed(2);
    canvas.dataset.splitCausticPhase = (t * 0.48).toFixed(2);
  }

  return {
    draw,
    centerBoundary: registered.boundary[Math.round(sourceWidth / 2)],
    dispose() {
      disposed = true;
      underwaterWindow?.style.removeProperty("clip-path");
      underwaterWindow?.style.removeProperty("-webkit-clip-path");
      canvas.width = 0;
      canvas.height = 0;
      surfaceLayer.width = 0;
      surfaceLayer.height = 0;
      causticLayer.width = 0;
      causticLayer.height = 0;
    },
  };
}

export type SplitWaterRuntime = Awaited<
  ReturnType<typeof createSplitWaterRuntime>
>;
