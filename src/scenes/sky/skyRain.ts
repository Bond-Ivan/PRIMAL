export type RainPlane = "far" | "mid" | "near";

interface Drop {
  x: number;
  y: number;
  speed: number;
  length: number;
  opacity: number;
}

const settings: Record<
  RainPlane,
  {
    count: number;
    speed: number;
    length: number;
    opacity: number;
    width: number;
  }
> = {
  far: { count: 140, speed: 260, length: 6, opacity: 0.15, width: 0.7 },
  mid: { count: 145, speed: 500, length: 15, opacity: 0.24, width: 0.9 },
  near: { count: 55, speed: 790, length: 29, opacity: 0.31, width: 1.2 },
};

const random = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 53.7) * 43758.5453;
  return value - Math.floor(value);
};

export function createRainRenderer(
  canvases: Record<RainPlane, HTMLCanvasElement>,
  quality: "full" | "light",
) {
  const planes = (Object.keys(canvases) as RainPlane[]).map(
    (name, planeIndex) => {
      const canvas = canvases[name];
      const context = canvas.getContext("2d");
      if (!context) return null;
      return { name, canvas, context, drops: [] as Drop[], planeIndex };
    },
  );
  let width = 0;
  let height = 0;

  const resize = (nextWidth: number, nextHeight: number) => {
    if (nextWidth === width && nextHeight === height) return;
    width = nextWidth;
    height = nextHeight;
    const scale = Math.min(
      quality === "full" ? 1.15 : 0.72,
      window.devicePixelRatio || 1,
      1280 / width,
      720 / height,
    );
    for (const plane of planes) {
      if (!plane) continue;
      const { canvas, context, name, planeIndex } = plane;
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      context.setTransform(
        canvas.width / width,
        0,
        0,
        canvas.height / height,
        0,
        0,
      );
      const density = Math.sqrt((width * height) / (1440 * 900));
      const count = Math.round(
        settings[name].count * density * (quality === "light" ? 0.52 : 1),
      );
      plane.drops = Array.from({ length: Math.max(12, count) }, (_, index) => {
        const seed = index + planeIndex * 941;
        return {
          x: random(seed + 1) * (width + 100) - 50,
          y: random(seed + 2) * (height + 120) - 60,
          speed: settings[name].speed * (0.72 + random(seed + 3) * 0.56),
          length: settings[name].length * (0.65 + random(seed + 4) * 0.7),
          opacity: settings[name].opacity * (0.65 + random(seed + 5) * 0.55),
        };
      });
      canvas.dataset.particleCapacity = String(plane.drops.length);
    }
  };

  const draw = (dt: number, wind: number, intensity: number) => {
    for (const plane of planes) {
      if (!plane) continue;
      const { canvas, context, drops, name } = plane;
      context.clearRect(0, 0, width, height);
      context.strokeStyle = name === "near" ? "#cfe6f1" : "#bbd2df";
      context.lineCap = "round";
      context.lineWidth = settings[name].width;
      const active = Math.floor(drops.length * intensity);
      for (let index = 0; index < drops.length; index++) {
        const drop = drops[index];
        drop.y += drop.speed * dt;
        drop.x += drop.speed * dt * wind * (name === "far" ? 0.4 : 0.7);
        if (drop.y > height + drop.length || drop.x > width + 60) {
          drop.y = -drop.length - random(index + drop.x) * height * 0.2;
          drop.x = random(index + drop.y + 71) * (width + 80) - 80;
        }
        if (index >= active) continue;
        context.globalAlpha = drop.opacity;
        context.beginPath();
        context.moveTo(drop.x, drop.y);
        context.lineTo(drop.x - drop.length * wind, drop.y - drop.length);
        context.stroke();
      }
      context.globalAlpha = 1;
      canvas.dataset.particleActive = String(active);
    }
  };

  const clear = () => {
    for (const plane of planes) {
      if (!plane) continue;
      plane.context.clearRect(0, 0, width, height);
      plane.canvas.dataset.particleActive = "0";
    }
  };

  return { resize, draw, clear };
}
