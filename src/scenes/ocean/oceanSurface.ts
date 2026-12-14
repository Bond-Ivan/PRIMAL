const smooth = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

/** Local refraction of the existing plate. Only the upper 28% has nonzero alpha. */
export function createOceanSurface(
  canvas: HTMLCanvasElement,
  source: HTMLImageElement,
) {
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) throw new Error("Ocean Canvas 2D is unavailable");
  const cache = document.createElement("canvas");
  const cacheContext = cache.getContext("2d", { willReadFrequently: true });
  if (!cacheContext) throw new Error("Ocean Canvas 2D is unavailable");
  let width = 0;
  let height = 0;
  let rows = 0;
  let sourceRows = 0;
  let pixels: Uint8ClampedArray | null = null;
  let output: ImageData | null = null;
  let waveA = new Float32Array(0);
  let waveB = new Float32Array(0);
  let light = new Float32Array(0);
  let envelope = new Float32Array(0);

  function prepare(quality: "full" | "light") {
    const nextWidth = quality === "light" ? 512 : 836;
    if (width === nextWidth && pixels) return;
    width = nextWidth;
    height = Math.round((width * source.naturalHeight) / source.naturalWidth);
    rows = Math.ceil(height * 0.28);
    sourceRows = rows + 4;
    canvas.width = width;
    canvas.height = height;
    cache.width = width;
    cache.height = sourceRows;
    cacheContext!.drawImage(source, 0, 0, width, height);
    pixels = cacheContext!.getImageData(0, 0, width, sourceRows).data;
    output = context!.createImageData(width, rows);
    waveA = new Float32Array(width);
    waveB = new Float32Array(width);
    light = new Float32Array(width);
    // Keep the ripples visible after the cover crop and fixed header, then
    // taper into the still depth without a horizontal join.
    envelope = Float32Array.from(
      { length: rows },
      (_, y) => 1 - smooth((y / height - 0.16) / 0.12),
    );
    canvas.dataset.surfaceExtent = "0.28";
  }

  return {
    draw(seconds: number, quality: "full" | "light") {
      if (!source.complete || !source.naturalWidth) return;
      prepare(quality);
      const data = output!.data;
      const input = pixels!;
      const resolution = width / 836;
      // Independent periods and directions avoid an obvious repeating translation.
      for (let x = 0; x < width; x++) {
        const u = x / resolution;
        waveA[x] = Math.sin(u * 0.039 - seconds * 1.07);
        waveB[x] = Math.sin(u * 0.063 + seconds * 0.79 + 1.7);
        light[x] =
          Math.cos(u * 0.039 - seconds * 1.07) * 0.032 +
          Math.sin(u * 0.021 + seconds * 0.61) * 0.018;
      }
      for (let y = 0; y < rows; y++) {
        const fade = envelope[y];
        const v = y / resolution;
        const cross = Math.sin(v * 0.14 + seconds * 0.91);
        const crossB = Math.cos(v * 0.073 - seconds * 0.67);
        for (let x = 0; x < width; x++) {
          const dx =
            (cross * 3.8 + waveA[x] * crossB * 2.2) * fade * resolution;
          const dy =
            (waveA[x] * 2.4 + waveB[x] * cross * 1.2) * fade * resolution;
          const sx = Math.max(0, Math.min(width - 1.001, x + dx));
          const sy = Math.max(0, Math.min(sourceRows - 1.001, y + dy));
          const x0 = Math.floor(sx);
          const y0 = Math.floor(sy);
          const fx = sx - x0;
          const fy = sy - y0;
          const a = (y0 * width + x0) * 4;
          const b = a + width * 4;
          const target = (y * width + x) * 4;
          const glint = 1 + light[x] * crossB * fade;
          for (let c = 0; c < 3; c++) {
            const upper = input[a + c] + (input[a + 4 + c] - input[a + c]) * fx;
            const lower = input[b + c] + (input[b + 4 + c] - input[b + c]) * fx;
            data[target + c] = (upper + (lower - upper) * fy) * glint;
          }
          data[target + 3] = Math.round(fade * 255);
        }
      }
      context!.putImageData(output!, 0, 0);
      canvas.dataset.surfaceTime = seconds.toFixed(2);
    },
    dispose() {
      canvas.width = canvas.height = 0;
      cache.width = cache.height = 0;
      pixels = null;
      output = null;
      waveA = waveB = light = envelope = new Float32Array(0);
    },
  };
}
