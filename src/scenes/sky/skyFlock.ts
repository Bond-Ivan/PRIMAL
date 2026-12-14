import {
  GLIDE_OFFSET_Y,
  RIG_HEIGHT,
  RIG_WIDTH,
  rigAsset,
  wings,
} from "./pterosaurRigConfig";

const clamp = (n: number) => Math.max(0, Math.min(1, n));

export interface DistantFlyer {
  x: number;
  y: number;
  width: number;
  angle: number;
  flap: number;
  opacity: number;
}

/** Independent routes, heights and wingbeat clocks for the two distant animals. */
export function sampleDistantFlyers(
  progress: number,
  time: number,
  mobile: boolean,
): readonly DistantFlyer[] {
  const p = clamp(progress);
  const fade = 1 - clamp((p - 0.7) / 0.23);
  return [
    {
      x: (mobile ? 0.19 : 0.31) + p * 0.23 + 0.11 * Math.sin(time * 0.115),
      y: (mobile ? 0.39 : 0.25) + 0.035 * Math.sin(time * 0.23 + 0.5),
      width: mobile ? 0.25 : 0.115,
      angle: -0.055 + 0.06 * Math.sin(time * 0.26),
      flap: 0.09 * Math.sin(time * 0.92 + 0.8),
      opacity: 0.58 * fade,
    },
    {
      x: (mobile ? 0.79 : 0.85) - p * 0.34 + 0.08 * Math.sin(time * 0.16 + 2),
      y: (mobile ? 0.31 : 0.38) + 0.06 * Math.sin(time * 0.17 + 1.2),
      width: mobile ? 0.18 : 0.075,
      angle: 0.09 + 0.05 * Math.sin(time * 0.33 + 1.3),
      flap: 0.075 * Math.sin(time * 1.21 + 2.6),
      opacity: 0.42 * fade,
    },
  ];
}

const image = async (name: string) => {
  const result = new Image();
  result.src = rigAsset(name);
  await result.decode();
  return result;
};

export async function createSkyFlock(canvas: HTMLCanvasElement) {
  const [left, right, body] = await Promise.all([
    image("wing-left-glide"),
    image("wing-right-glide"),
    image("pterosaur-body"),
  ]);
  const context = canvas.getContext("2d")!;
  let width = 0;
  let height = 0;
  let scale = 1;
  let frames = 0;

  const resize = (quality: "full" | "light") => {
    const bounds = canvas.getBoundingClientRect();
    const dpr = Math.min(
      window.devicePixelRatio || 1,
      quality === "light" ? 0.85 : 1.3,
    );
    const nextWidth = Math.round(bounds.width * dpr);
    const nextHeight = Math.round(bounds.height * dpr);
    if (width === nextWidth && height === nextHeight) return;
    width = nextWidth;
    height = nextHeight;
    scale = width / Math.max(1, bounds.width);
    canvas.width = width;
    canvas.height = height;
  };

  return {
    draw(
      progress: number,
      time: number,
      pointerX: number,
      pointerY: number,
      idleX: number,
      idleY: number,
      mobile: boolean,
      quality: "full" | "light",
    ) {
      resize(quality);
      context.clearRect(0, 0, width, height);
      const flyers = sampleDistantFlyers(progress, time, mobile);
      for (let index = 0; index < flyers.length; index++) {
        const flyer = flyers[index];
        if (flyer.opacity <= 0) continue;
        const bodyWidth = flyer.width * width;
        const bodyScale = bodyWidth / RIG_WIDTH;
        context.save();
        context.translate(
          flyer.x * width +
            (-pointerX * (index ? 23 : 17) + idleX * 0.4) * scale,
          flyer.y * height -
            pointerY * (index ? 14 : 10) * scale +
            idleY * 0.4 * scale,
        );
        context.rotate(flyer.angle);
        context.scale(bodyScale, bodyScale);
        context.translate(-RIG_WIDTH / 2, -RIG_HEIGHT * 0.53);
        context.globalAlpha = flyer.opacity;
        context.filter = "saturate(0.48) contrast(0.75) brightness(0.76)";
        for (const [side, texture, direction] of [
          ["left", left, -1],
          ["right", right, 1],
        ] as const) {
          const pivot = wings[side].shoulder;
          context.save();
          context.translate(pivot.x, pivot.y);
          context.rotate(direction * flyer.flap);
          context.drawImage(texture, -pivot.x, GLIDE_OFFSET_Y - pivot.y);
          context.restore();
        }
        context.drawImage(body, 0, GLIDE_OFFSET_Y);
        context.restore();
      }
      canvas.dataset.flyerCount = String(
        flyers.filter((flyer) => flyer.opacity > 0).length,
      );
      canvas.dataset.flyerFrame = String(++frames);
      canvas.dataset.flyerPhases = flyers
        .map((flyer) => flyer.flap.toFixed(3))
        .join(",");
    },
    clear() {
      context.clearRect(0, 0, width, height);
      canvas.dataset.flyerCount = "0";
    },
  };
}
