type Quality = "full" | "light";

const fish = [
  {
    name: "fish1.webp",
    x: 0.038,
    y: 0.505,
    width: 0.224,
    depth: 0.67,
    phase: 0,
    direction: 1,
    rate: 0.47,
  },
  {
    name: "fish2.webp",
    x: 0.68,
    y: 0.333,
    width: 0.226,
    depth: 0.88,
    phase: 2.1,
    direction: -1,
    rate: 0.29,
  },
  {
    name: "fish3.webp",
    x: 0.459,
    y: 0.655,
    width: 0.122,
    depth: 0.33,
    phase: 4.7,
    direction: 1,
    rate: 0.37,
  },
  {
    name: "fish4.webp",
    x: 0.214,
    y: 0.74,
    width: 0.151,
    depth: 0.25,
    phase: 3.2,
    direction: -1,
    rate: 0.39,
  },
  {
    name: "fish5.webp",
    x: 0.657,
    y: 0.706,
    width: 0.126,
    depth: 0.31,
    phase: 1.3,
    direction: 1,
    rate: 0.34,
  },
] as const;

const particles = Array.from({ length: 68 }, (_, index) => ({
  x: ((index * 71 + 29) % 997) / 997,
  y: ((index * 139 + 67) % 991) / 991,
  depth: 0.2 + ((index * 47) % 73) / 100,
  size: 0.45 + ((index * 17) % 9) / 10,
}));

function sizeCanvas(canvas: HTMLCanvasElement, quality: Quality) {
  const density = Math.min(
    devicePixelRatio || 1,
    quality === "light" ? 1 : 1.5,
  );
  const width = Math.max(2, Math.round(canvas.clientWidth * density));
  const height = Math.max(2, Math.round(canvas.clientHeight * density));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  return { width, height, density };
}

export function createUnderwaterDepthRuntime(
  stage: HTMLElement,
  images: Record<string, HTMLImageElement>,
) {
  const fishCanvas =
    stage.querySelector<HTMLCanvasElement>("[data-depth-fish]")!;
  const fishAnchor = stage.querySelector<HTMLElement>(
    "[data-depth-fish-anchor]",
  );
  const particlesCanvas = stage.querySelector<HTMLCanvasElement>(
    "[data-depth-particles]",
  )!;
  const fishContext = fishCanvas.getContext("2d", { alpha: true });
  const particleContext = particlesCanvas.getContext("2d", { alpha: true });
  return {
    lastDraw: -Infinity,
    draw(
      time: number,
      motion: number,
      pointerX: number,
      pointerY: number,
      depth: number,
      quality: Quality,
    ) {
      if (fishContext) {
        const { width, height } = sizeCanvas(fishCanvas, quality);
        fishContext.clearRect(0, 0, width, height);
        const unit = width / 1400;
        // The wide composition crops fish 2 off screen on tablets. Follow
        // fish 3 there so the discovery marker remains on a visible fish.
        const viewportWidth =
          stage.closest("[data-river-viewport]")?.clientWidth ?? innerWidth;
        const anchorFish =
          viewportWidth > 700 && viewportWidth <= 900
            ? "fish3.webp"
            : "fish2.webp";
        for (const item of fish) {
          const image = images[item.name];
          const fishWidth = item.width * width;
          const fishHeight =
            (fishWidth * image.naturalHeight) / image.naturalWidth;
          const driftX =
            Math.sin(time * item.rate + item.phase) * 28 * unit * motion;
          const driftY = Math.sin(time * 0.63 + item.phase) * 8 * unit * motion;
          const x = (item.x + pointerX * 0.018 * item.depth) * width + driftX;
          const y = (item.y + pointerY * 0.014 * item.depth) * height + driftY;
          if (item.name === anchorFish && fishAnchor) {
            fishAnchor.style.left = `${((x + fishWidth * 0.54) / width) * 100}%`;
            fishAnchor.style.top = `${((y + fishHeight * 0.43) / height) * 100}%`;
          }
          fishContext.save();
          fishContext.translate(x + fishWidth * 0.5, y + fishHeight * 0.5);
          const scale = 1 + depth * (0.035 + 0.06 * item.depth);
          fishContext.scale(scale, scale);
          fishContext.rotate(
            0.011 * Math.sin(time * 0.55 + item.phase) * motion,
          );
          fishContext.globalAlpha = item.depth < 0.4 ? 0.83 : 1;
          const slices = quality === "light" ? 36 : 56;
          const sliceWidth = fishWidth / slices;
          for (let index = 0; index < slices; index++) {
            const u = (index + 0.5) / slices;
            const tail = Math.pow(item.direction === 1 ? 1 - u : u, 2.4);
            const bend =
              Math.sin(time * (2.5 + 0.5 * item.depth) + u * 9 + item.phase) *
              tail *
              8 *
              unit *
              motion;
            const sourceX = (index * image.naturalWidth) / slices;
            fishContext.drawImage(
              image,
              sourceX,
              0,
              image.naturalWidth / slices + 1,
              image.naturalHeight,
              -fishWidth / 2 + index * sliceWidth,
              -fishHeight / 2 + bend,
              sliceWidth + 1.3,
              fishHeight,
            );
          }
          fishContext.restore();
        }
      }
      if (particleContext) {
        const { width, height, density } = sizeCanvas(particlesCanvas, quality);
        particleContext.clearRect(0, 0, width, height);
        for (const particle of particles) {
          const x =
            ((particle.x +
              Math.sin(time * 0.11 + particle.y * 13) * 0.002 * particle.depth +
              1) %
              1) *
            width;
          const y =
            ((particle.y - time * 0.0017 * particle.depth + 1) % 1) * height;
          particleContext.fillStyle = `rgba(207,227,199,${(0.025 + 0.055 * particle.depth).toFixed(3)})`;
          particleContext.fillRect(
            x,
            y,
            particle.size * density,
            particle.size * density,
          );
        }
      }
      stage.dataset.depthDraws = String(
        Number(stage.dataset.depthDraws ?? 0) + 1,
      );
    },
  };
}
