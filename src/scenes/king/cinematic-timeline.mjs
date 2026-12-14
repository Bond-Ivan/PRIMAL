import { layout } from "./layout.mjs";
// One scroll-controlled timeline. Stateless mapping makes reverse scrolling exact.
export const CUTS = Object.freeze({
  introToCloseup: 0.325,
  closeupToFull: 0.67,
});
export const PHASES = Object.freeze([
  { id: "valley", title: "The Land of Fire", from: 0, to: 0.325 },
  { id: "encounter", title: "The Predator Revealed", from: 0.325, to: 0.67 },
  { id: "king", title: "The Last King", from: 0.67, to: 1 },
]);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
export function pointerGain(progress) {
  const distance = Math.min(
    Math.abs(progress - CUTS.introToCloseup),
    Math.abs(progress - CUTS.closeupToFull),
  );
  const u = clamp01((distance - 0.012) / 0.048);
  return u * u * (3 - 2 * u);
}
function smooth(a, b, t) {
  const u = clamp01((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}
// Close encounter uses the same rock, a brief peek followed by a short withdrawal
// behind it. The cut happens during a covered interval, not a dissolve/morph.
export function cinematicState(progress, width, height) {
  if (!Number.isFinite(progress) || !(width > 0 && height > 0))
    throw Error("Invalid cinematic input");
  const u = clamp01(progress),
    aspect = width / height;
  const peek =
    aspect < 0.8 ? 0.55 : aspect >= 1.15 && aspect < 1.6 ? 0.32 : 0.35;
  let rock = 1,
    shot = "intro";
  if (u < 0.325) {
    rock = 1 - smooth(0.16, 0.3, u);
  } else if (u < 0.67) {
    shot = "closeup";
    rock = peek * smooth(0.345, 0.48, u) * (1 - smooth(0.55, 0.645, u));
  } else {
    shot = "full";
    rock = smooth(0.69, 0.94, u);
  }
  const phase = PHASES[shot === "intro" ? 0 : shot === "closeup" ? 1 : 2];
  return {
    progress: u,
    shot,
    phase: phase.id,
    title: phase.title,
    rockProgress: rock,
    peek,
    shadowOpacity: shot === "full" ? smooth(0, 0.35, rock) : 0,
    covered: rock === 0,
    pointerGain: pointerGain(u),
  };
}
export function cinematicLayout(
  width,
  height,
  progress,
  { zoom = 1, panY = 0, pointerX = 0, pointerY = 0, forceShot = null } = {},
) {
  const s = cinematicState(progress, width, height),
    shot = forceShot ?? s.shot,
    gain = s.pointerGain;
  if (!["intro", "closeup", "full"].includes(shot)) throw Error("Invalid shot");
  const q = layout(width, height, {
    progress: s.rockProgress,
    zoom,
    panY,
    pointerX: pointerX * gain || 0,
    pointerY: pointerY * gain || 0,
    shot: shot === "closeup" ? "closeup" : "full",
    intro: shot === "intro",
    coverIntro: true,
  });
  return {
    ...q,
    cinematic: {
      ...s,
      shot,
      pointerGain: gain,
      shadowOpacity: shot === "full" ? s.shadowOpacity : 0,
    },
  };
}
export function renderCinematic(
  scene,
  {
    width = 1600,
    height = 900,
    progress = 0,
    zoom = 1,
    panY = 0,
    ...options
  } = {},
) {
  const q = cinematicLayout(width, height, progress, { zoom, panY });
  return scene.render({
    ...options,
    width,
    height,
    shot: q.cinematic.shot,
    progress: q.cinematic.rockProgress,
    zoom,
    panY,
    layoutOverride: q,
    shadowOpacity: q.cinematic.shadowOpacity,
  });
}
