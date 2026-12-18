const X = 448;
const Y = 490;
export const WIDTH = 480;
export const HEIGHT = 284;
const FRAME_WIDTH = 1672;
const FRAME_HEIGHT = 941;

export function canvas(width = WIDTH, height = HEIGHT) {
  const node = document.createElement("canvas");
  node.width = width;
  node.height = height;
  return node;
}

async function image(name: string) {
  const load = async (extension: "webp" | "png") => {
    const node = new Image();
    node.decoding = "async";
    node.src =
      extension === "webp"
        ? `/assets-optimized/scene-01/${name}.webp`
        : `/scene-01/${name}.png`;
    await node.decode();
    return node;
  };
  try {
    return await load("webp");
  } catch {
    return load("png");
  }
}

function cropMask(source: HTMLImageElement) {
  const output = canvas();
  const context = output.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(source, -X, -Y, FRAME_WIDTH, FRAME_HEIGHT);
  const pixels = context.getImageData(0, 0, WIDTH, HEIGHT);
  let clear = 0;
  for (let index = 3; index < pixels.data.length; index += 4) {
    if (pixels.data[index] < 8) clear++;
  }
  if (clear < WIDTH * HEIGHT * 0.01) {
    for (let index = 0; index < pixels.data.length; index += 4) {
      pixels.data[index + 3] = Math.round(
        pixels.data[index] * 0.21 +
          pixels.data[index + 1] * 0.72 +
          pixels.data[index + 2] * 0.07,
      );
    }
    context.putImageData(pixels, 0, 0);
  }
  return output;
}

let maskPromise: Promise<[HTMLCanvasElement, HTMLCanvasElement]> | undefined;
export function prepareWaterMasks() {
  maskPromise ??= Promise.all([
    image("s01-waterfall-flow-mask"),
    image("s01-waterfall-mist-mask"),
  ])
    .then(
      ([flow, spray]) =>
        [cropMask(flow), cropMask(spray)] as [
          HTMLCanvasElement,
          HTMLCanvasElement,
        ],
    )
    .catch((error: unknown) => {
      maskPromise = undefined;
      throw error;
    });
  return maskPromise!;
}
