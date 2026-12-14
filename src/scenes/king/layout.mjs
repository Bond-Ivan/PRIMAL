// Chapter 06 spatial calibration, no dependencies. All positions are CSS/world pixels, x right/y down.
export const dimensions = {
  base: [1672, 941],
  volcano: [1717, 916],
  smoke: [1342, 1648],
  distant: [1914, 822],
  mid: [1914, 822],
  ferns: [1448, 1086],
  boulders: [1448, 1086],
  tree: [1448, 1086],
  reveal: [1086, 1448],
  master: [2106, 1014],
  closeup: [1736, 1021],
};
export const factors = {
  base: 0.2,
  volcano: 0.08,
  smoke: 0.08,
  // These rock shelves share the terrain camera so their lower edges do not slide.
  distant: 0.2,
  mid: 0.2,
  master: 0.2,
  closeup: 0.2,
  ferns: 0.95,
  boulders: 0.85,
  tree: 0.65,
};
// Maximum pointer travel in world pixels at 1600px width. Geologically attached
// surfaces and the animal use one offset; the volcano and plume use another.
export const pointerTravel = {
  base: 10,
  master: 10,
  closeup: 10,
  mid: 10,
  distant: 10,
  volcano: 6,
  smoke: 6,
  tree: 28,
  boulders: 40,
  ferns: 52,
  reveal: 60,
};
export const ventUV = [937.5 / 1717, 265.5 / 916],
  smokeAnchorUV = [603.5 / 1342, 1578.5 / 1648];
export const feet = [
  [540, 884],
  [680, 892],
  [1210, 897],
  [1320, 905],
  [1460, 894],
];
export const drawOrder = [
  "base",
  "smoke",
  "volcano",
  "distant",
  "mid",
  "shadow",
  "master",
  "closeup",
  "ferns",
  "boulders",
  "tree",
  "reveal",
];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function rect(id, x, y, scale) {
  const [w, h] = dimensions[id];
  return { x, y, w: w * scale, h: h * scale, scale };
}
export function point(r, u, v) {
  return [r.x + u * r.w, r.y + v * r.h];
}
export function sourcePoint(id, r, x, y) {
  return point(r, x / dimensions[id][0], y / dimensions[id][1]);
}
// All camera displacements are tied to the same parent camera input. Zoom applies to all world layers.
export function layout(
  width,
  height,
  {
    progress = 1,
    zoom = 1,
    panY = 0,
    pointerX = 0,
    pointerY = 0,
    shot = "full",
    intro = false,
    coverIntro = false,
  } = {},
) {
  if (!(width > 0 && height > 0)) throw Error("Invalid viewport");
  const W = 1600,
    H = (W * height) / width,
    k = width / W,
    p = clamp(progress, 0, 1),
    Z = clamp(zoom, 1, 1.08),
    dy = clamp(panY, -12, 12),
    px = clamp(pointerX, -1, 1),
    py = clamp(pointerY, -1, 1),
    cam = -180 * (1 - p);
  const portrait = H > 1250,
    floor = H * (portrait ? 0.74 : 0.87),
    center = W * 0.53,
    R = {};
  const bs = Math.max((W + 300) / 1672, (H + 160) / 941),
    bw = 1672 * bs,
    bh = 941 * bs;
  R.base = rect("base", (W - bw) / 2 + 30, H - bh + 70, bs);
  const ds = 1980 / 1914,
    db = floor - (portrait ? H * 0.12 : Math.min(150, H * 0.16));
  R.distant = rect("distant", -120, db - 706 * ds, ds);
  const ms = 1900 / 1914;
  R.mid = rect("mid", -95, floor - (portrait ? H * 0.035 : 32) - 809 * ms, ms);
  const vs = Math.min(1220 / 1717, (H * 0.42) / (761 - 265.5)),
    ventY = db - 40 - (761 - 265.5) * vs;
  R.volcano = rect(
    "volcano",
    Math.max(0.33 * W, W + 100 - 1717 * vs),
    ventY - 265.5 * vs,
    vs,
  );
  const ss = Math.min(vs * (portrait ? 0.32 : 0.29), (ventY + 35) / 1578.5),
    V = point(R.volcano, ...ventUV);
  R.smoke = rect("smoke", V[0] - 603.5 * ss, V[1] - 1578.5 * ss, ss);
  const as = Math.min((W * 0.78) / 1885, (H * 0.64) / 818);
  R.master = rect(
    "master",
    center - ((121 + 2006) / 2) * as,
    floor - 905 * as,
    as,
  );
  // close-up shot is a separate, opaque-cut candidate. No interpolation between animal textures.
  const cs = Math.max(
    (W * 0.76) / 1605,
    Math.min((H * 0.79) / 941, (W * 0.96) / 1605),
  );
  R.closeup = rect(
    "closeup",
    W - 1736 * cs + 105,
    Math.max(-25, H * 0.9 - 1021 * cs),
    cs,
  );
  const fs = (portrait ? 760 : 730) / 1448;
  R.ferns = rect("ferns", -85, H + 75 - 1086 * fs, fs);
  const bws = (portrait ? 860 : 760) / 1448;
  R.boulders = rect("boulders", W + 215 - 1448 * bws, H + 80 - 1086 * bws, bws);
  const ts = (portrait ? 1030 : 1000) / 1448;
  R.tree = rect(
    "tree",
    W + (H < 800 ? 350 : 235) - 1448 * ts,
    portrait ? -155 : H < 800 ? -420 : -325,
    ts,
  );
  const rs = Math.max(2.25, (H * 1.22) / 1448),
    rw = 1086 * rs,
    rh = 1448 * rs;
  const start = W * 1.06 - rw,
    end = W + 90;
  R.reveal = rect(
    "reveal",
    intro && !coverIntro ? end : start + (end - start) * p,
    Math.max(-0.48 * rh, H + 100 - rh),
    rs,
  );
  // Group transforms are identical for the base and animal. Use the same transform for shadows/hotspots.
  const focal = [W * 0.5, H * 0.6];
  function worldTransform(id, r) {
    const f = factors[id] ?? 1,
      cx = id === "reveal" ? 0 : cam * f,
      cy = dy * f;
    return {
      x: (focal[0] + (r.x + cx - focal[0]) * Z) * k,
      y: (focal[1] + (r.y + cy - focal[1]) * Z) * k,
      w: r.w * Z * k,
      h: r.h * Z * k,
      scale: r.scale * Z * k,
    };
  }
  const screen = Object.fromEntries(
    Object.entries(R).map(([id, r]) => {
      const transformed = worldTransform(id, r);
      const travel = pointerTravel[id] ?? 0;
      transformed.x += px * travel * k;
      transformed.y += py * travel * 0.42 * k;
      return [id, transformed];
    }),
  );
  const footScreen = feet.map(([x, y]) =>
    sourcePoint("master", screen.master, x, y),
  );
  const groundSourceFeet = feet.map(([x, y]) => [
    (R.master.x + x * as - R.base.x) / bs,
    (R.master.y + y * as - R.base.y) / bs,
  ]);
  return {
    width,
    height,
    world: { width: W, height: H },
    camera: {
      progress: p,
      translationX: cam,
      panY: dy,
      pointerX: px,
      pointerY: py,
      zoom: Z,
      focal,
      units: "world pixels",
    },
    shot: intro ? "intro" : shot,
    rects: screen,
    restRects: R,
    visible: drawOrder.filter((id) =>
      id === "master"
        ? !intro && shot === "full"
        : id === "closeup"
          ? !intro && shot === "closeup"
          : id === "shadow"
            ? !intro && shot === "full"
            : true,
    ),
    anchors: {
      vent: point(screen.volcano, ...ventUV),
      smoke: point(screen.smoke, ...smokeAnchorUV),
      feet: footScreen,
      groundSourceFeet,
      eye: sourcePoint(
        shot === "closeup" ? "closeup" : "master",
        screen[shot === "closeup" ? "closeup" : "master"],
        ...(shot === "closeup" ? [695, 224] : [431, 197]),
      ),
    },
    depth: { ...factors, reveal: (end - start) / 180 },
    integration: {
      distantFeatherPx: 42 * Z * k,
      midFeatherPx: 48 * Z * k,
      volcanoFeatherPx: 26 * Z * k,
      smokeScaleRatio: ss / vs,
      baseline: floor * k,
    },
  };
}
