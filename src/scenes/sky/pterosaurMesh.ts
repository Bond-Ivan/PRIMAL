import {
  GLIDE_HEIGHT,
  GLIDE_OFFSET_Y,
  RIG_WIDTH,
  wings,
  type Landmark,
  type WingMapping,
  type WingSide,
} from "./pterosaurRigConfig";

export const MESH_COLUMNS = 24;
export const MESH_ROWS = 12;
export const MESH_VERTICES = (MESH_COLUMNS + 1) * (MESH_ROWS + 1);
export const MESH_TRIANGLES = MESH_COLUMNS * MESH_ROWS * 2;

const smooth = (value: number) => value * value * (3 - 2 * value);
const span = (mapping: WingMapping, x: number) =>
  Math.max(
    0,
    Math.min(
      1,
      Math.abs((x - mapping.shoulder.x) / (mapping.tip.x - mapping.shoulder.x)),
    ),
  );

function articulationAt(mapping: WingMapping, x: number, raised: boolean) {
  const reference = raised ? mapping.up : mapping.down;
  const pivot = mapping.elbow;
  const elbowT = span(mapping, pivot.x);
  const t = span(mapping, x);
  if (t <= elbowT) return 0;
  const control = (source: Landmark, target: Landmark) => {
    const sourceAngle = Math.atan2(source.y - pivot.y, source.x - pivot.x);
    const targetAngle = Math.atan2(
      target.y - reference.elbow.y,
      target.x - reference.elbow.x,
    );
    const delta = targetAngle - sourceAngle;
    return {
      t: span(mapping, source.x),
      angle: Math.atan2(Math.sin(delta), Math.cos(delta)),
    };
  };
  const points = [
    { t: elbowT, angle: 0 },
    control(mapping.wrist, reference.wrist),
    control(mapping.tip, reference.tip),
  ];
  for (let index = 1; index < points.length; index++) {
    const before = points[index - 1];
    const after = points[index];
    if (t > after.t && index < points.length - 1) continue;
    const u = smooth(
      Math.max(0, Math.min(1, (t - before.t) / (after.t - before.t))),
    );
    return before.angle * (1 - u) + after.angle * u;
  }
  return 0;
}

export function deformPoint(
  side: WingSide,
  source: Landmark,
  deflection: number,
): Landmark {
  const mapping = wings[side];
  const elbowT = span(mapping, mapping.elbow.x);
  const t = span(mapping, source.x);
  // Keep the shoulder and upper arm registered to the body image. Only the
  // membrane outside the elbow bends, so the socket cannot pull apart.
  if (t <= elbowT) return { ...source };
  const magnitude = Math.min(1, Math.abs(deflection));
  const angle =
    articulationAt(mapping, source.x, deflection >= 0) * magnitude * 0.55;
  const localX = source.x - mapping.elbow.x;
  const localY = source.y - mapping.elbow.y;
  const distalT = (t - elbowT) / (1 - elbowT);
  const membrane =
    Math.sin(Math.PI * distalT) *
    Math.sin(
      Math.PI *
        Math.max(0, Math.min(1, (source.y - GLIDE_OFFSET_Y) / GLIDE_HEIGHT)),
    ) *
    magnitude *
    (side === "left" ? -4 : 4);
  return {
    x: mapping.elbow.x + localX * Math.cos(angle) - localY * Math.sin(angle),
    y:
      mapping.elbow.y +
      localX * Math.sin(angle) +
      localY * Math.cos(angle) +
      membrane,
  };
}

export function meshIndices() {
  const indices = new Uint16Array(MESH_TRIANGLES * 3);
  let pointer = 0;
  for (let row = 0; row < MESH_ROWS; row++) {
    for (let column = 0; column < MESH_COLUMNS; column++) {
      const a = row * (MESH_COLUMNS + 1) + column;
      const b = a + 1;
      const c = a + MESH_COLUMNS + 1;
      const d = c + 1;
      indices.set([a, b, c, b, d, c], pointer);
      pointer += 6;
    }
  }
  return indices;
}

export function wingVertices(
  side: WingSide,
  deflection: number,
  target?: Float32Array,
) {
  const result = target ?? new Float32Array(MESH_VERTICES * 4);
  const mapping = wings[side];
  let pointer = 0;
  for (let row = 0; row <= MESH_ROWS; row++) {
    const sourceY = (row / MESH_ROWS) * GLIDE_HEIGHT;
    for (let column = 0; column <= MESH_COLUMNS; column++) {
      const sourceX =
        mapping.sourceX[0] +
        (column / MESH_COLUMNS) * (mapping.sourceX[1] - mapping.sourceX[0]);
      const point = deformPoint(
        side,
        { x: sourceX, y: sourceY + GLIDE_OFFSET_Y },
        deflection,
      );
      result[pointer++] = point.x;
      result[pointer++] = point.y;
      result[pointer++] = sourceX / RIG_WIDTH;
      result[pointer++] = sourceY / GLIDE_HEIGHT;
    }
  }
  return result;
}

export function minimumTriangleArea(
  vertices: Float32Array,
  indices: Uint16Array,
) {
  let min = Infinity;
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 4;
    const b = indices[i + 1] * 4;
    const c = indices[i + 2] * 4;
    const area =
      (vertices[b] - vertices[a]) * (vertices[c + 1] - vertices[a + 1]) -
      (vertices[b + 1] - vertices[a + 1]) * (vertices[c] - vertices[a]);
    min = Math.min(min, area);
  }
  return min;
}
