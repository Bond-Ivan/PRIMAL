import {
  GLIDE_HEIGHT,
  GLIDE_OFFSET_Y,
  RIG_HEIGHT,
  RIG_WIDTH,
  wings,
  type Landmark,
} from "./pterosaurRigConfig";
import { MESH_COLUMNS, MESH_ROWS, wingVertices } from "./pterosaurMesh";
import type { NoteId } from "../dawn/exploration/content";
import { isOpaqueAt } from "../dawn/exploration/occlusion";
import { sampleSkyFlight, skyInspectionAvailability } from "./skyFlight";

export type SkyAnchor = { id: NoteId; kind: "body" | "wing"; point: Landmark };
// The original 724px textures were registered once at y + 520 in Stage 4.3.
export const skyAnchors: readonly SkyAnchor[] = [
  { id: "s03-cranial-crest", kind: "body", point: { x: 1181, y: 590 } },
  { id: "s03-wing-anatomy", kind: "wing", point: { x: 1750, y: 830 } },
  { id: "s03-flight", kind: "body", point: { x: 1090, y: 920 } },
  { id: "s03-diet", kind: "body", point: { x: 1531, y: 785 } },
];

const compactOffsets: Record<string, [number, number]> = {
  "s03-cranial-crest": [-58, -48],
  "s03-wing-anatomy": [52, -44],
  "s03-flight": [-50, 48],
  "s03-diet": [55, 50],
};

/** The same two triangles and live vertices used by the WebGL wing renderer. */
export function wingMeshPoint(source: Landmark, deflection: number): Landmark {
  const mapping = wings.right;
  const u = Math.max(
    0,
    Math.min(
      MESH_COLUMNS - 0.00001,
      ((source.x - mapping.sourceX[0]) /
        (mapping.sourceX[1] - mapping.sourceX[0])) *
        MESH_COLUMNS,
    ),
  );
  const v = Math.max(
    0,
    Math.min(
      MESH_ROWS - 0.00001,
      ((source.y - GLIDE_OFFSET_Y) / GLIDE_HEIGHT) * MESH_ROWS,
    ),
  );
  const col = Math.floor(u),
    row = Math.floor(v),
    fx = u - col,
    fy = v - row;
  const a = row * (MESH_COLUMNS + 1) + col;
  const b = a + 1,
    c = a + MESH_COLUMNS + 1,
    d = c + 1;
  const vertices = wingVertices("right", deflection);
  const mix = (index: number) =>
    fx + fy <= 1
      ? vertices[a * 4 + index] * (1 - fx - fy) +
        vertices[b * 4 + index] * fx +
        vertices[c * 4 + index] * fy
      : vertices[b * 4 + index] * (1 - fy) +
        vertices[d * 4 + index] * (fx + fy - 1) +
        vertices[c * 4 + index] * (1 - fx);
  return { x: mix(0), y: mix(1) };
}

export function updateSkyHotspots(section: HTMLElement, progress: number) {
  const viewport = section.querySelector<HTMLElement>("[data-sky-viewport]");
  const layer = section.querySelector<HTMLElement>("[data-sky-hotspots]");
  if (!viewport || !layer) return;
  const availability = skyInspectionAvailability(
    sampleSkyFlight(progress, 0, viewport.clientWidth <= 700),
  );
  const active =
    availability.available && section.dataset.skyPanelOpen !== "true";
  const interactive = availability.opacity >= 0.99;
  if (!active) {
    layer.dataset.visible = "false";
    for (const marker of layer.querySelectorAll<HTMLButtonElement>(
      "[data-sky-hotspot]",
    )) {
      marker.hidden = true;
      marker.tabIndex = -1;
      marker.disabled = true;
    }
    return;
  }
  const rig = section.querySelector<HTMLElement>("[data-ptero-rig]");
  const world = section.querySelector<HTMLElement>("[data-ptero-world]");
  if (!rig || !world) {
    layer.dataset.visible = "false";
    return;
  }
  const deflection = Number(rig.dataset.rigDeflection || 0);
  const bounds = viewport.getBoundingClientRect();
  const mobile = bounds.width <= 700;
  const worldZ = Number(getComputedStyle(world).zIndex);
  const occluders = ["leftRock", "rightRock"].flatMap((id) =>
    [
      ...section.querySelectorAll<HTMLImageElement>(
        `[data-sky-layer="${id}"] img`,
      ),
    ].filter(
      (image) =>
        Number(
          getComputedStyle(image.closest<HTMLElement>("[data-sky-layer]")!)
            .zIndex,
        ) > worldZ,
    ),
  );
  const projected = new Map<NoteId, { rect: DOMRect; x: number; y: number }>();
  for (const { id, kind, point } of skyAnchors) {
    const anchor = section.querySelector<HTMLElement>(
      `[data-sky-anchor="${id}"]`,
    );
    if (!anchor) continue;
    const local = kind === "wing" ? wingMeshPoint(point, deflection) : point;
    anchor.style.left = `${(local.x / RIG_WIDTH) * 100}%`;
    anchor.style.top = `${(local.y / RIG_HEIGHT) * 100}%`;
    const rect = anchor.getBoundingClientRect();
    projected.set(id, {
      rect,
      x: rect.left - bounds.left,
      y: rect.top - bounds.top,
    });
  }
  const points = [...projected.values()];
  const crowded = points.some((a, index) =>
    points.some(
      (b, other) => other !== index && Math.hypot(a.x - b.x, a.y - b.y) < 54,
    ),
  );
  layer.dataset.visible = String(active);
  for (const { id } of skyAnchors) {
    const projectedPoint = projected.get(id);
    const marker = layer.querySelector<HTMLButtonElement>(
      `[data-sky-hotspot="${id}"]`,
    );
    if (!projectedPoint || !marker) continue;
    const { rect, x, y } = projectedPoint;
    // The animal is much smaller on phones, so its four anatomy anchors
    // converge. Spread only the buttons and draw leaders to the live anchors.
    const offset = mobile || crowded;
    const [offsetX, offsetY] = offset ? compactOffsets[id] : [0, 0];
    const buttonX = Math.max(27, Math.min(bounds.width - 27, x + offsetX));
    const buttonY = Math.max(110, Math.min(bounds.height - 153, y + offsetY));
    const leaderX = x - buttonX;
    const leaderY = y - buttonY;
    const safe =
      x > 27 && x < bounds.width - 27 && y > 105 && y < bounds.height - 148;
    const copy =
      x < Math.min(bounds.width * (mobile ? 0.82 : 0.43), 550) &&
      y < bounds.height * (mobile ? 0.42 : 0.47);
    const blocked = occluders.some((image) =>
      isOpaqueAt(image, rect.left, rect.top),
    );
    const now = performance.now();
    const committed = marker.dataset.occluded === "true";
    if (blocked !== committed) {
      if (marker.dataset.pendingOcclusion !== String(blocked)) {
        marker.dataset.pendingOcclusion = String(blocked);
        marker.dataset.pendingSince = String(now);
      } else if (now - Number(marker.dataset.pendingSince) > 140) {
        marker.dataset.occluded = String(blocked);
      }
    } else {
      marker.dataset.pendingOcclusion = "";
    }
    const visible =
      active &&
      safe &&
      !copy &&
      marker.dataset.occluded !== "true" &&
      rig?.dataset.rigReady === "true";
    marker.hidden = !visible;
    marker.tabIndex = visible && interactive ? 0 : -1;
    marker.disabled = !visible || !interactive;
    marker.dataset.skyOffset = String(offset);
    marker.style.setProperty(
      "--sky-leader-length",
      `${Math.hypot(leaderX, leaderY).toFixed(2)}px`,
    );
    marker.style.setProperty(
      "--sky-leader-angle",
      `${Math.atan2(leaderY, leaderX)}rad`,
    );
    marker.style.transform = `translate3d(${buttonX.toFixed(2)}px,${buttonY.toFixed(2)}px,0) translate(-50%,-50%)`;
  }
}
