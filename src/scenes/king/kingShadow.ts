import type { KingCinematicLayout } from "./cinematic-timeline.mjs";

interface ShadowEllipse {
  x: number;
  y: number;
  rx: number;
  ry: number;
  opacity: number;
}

export function kingShadowGeometry(
  layout: KingCinematicLayout,
): ShadowEllipse[] {
  const feet = layout.anchors.feet;
  const scale = layout.rects.master.scale;
  const xs = feet.map(([x]) => x);
  const averageY = feet.reduce((sum, [, y]) => sum + y, 0) / feet.length;
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const ellipses: ShadowEllipse[] = [
    {
      x: (minX + maxX) / 2 + 100 * scale,
      y: averageY - 30 * scale,
      rx: (maxX - minX) * 0.65 + 60 * scale,
      ry: 66 * scale,
      opacity: 0.36,
    },
  ];
  for (const group of [feet.slice(0, 2), feet.slice(2)]) {
    const groupX = group.map(([x]) => x);
    const groupY = group.reduce((sum, [, y]) => sum + y, 0) / group.length;
    ellipses.push({
      x: (Math.min(...groupX) + Math.max(...groupX)) / 2,
      y: groupY,
      rx: (Math.max(...groupX) - Math.min(...groupX)) * 0.66 + 22 * scale,
      ry: 23 * scale,
      opacity: 0.73,
    });
    for (const [x, y] of group) {
      ellipses.push({ x, y, rx: 30 * scale, ry: 10 * scale, opacity: 0.52 });
    }
  }
  return ellipses;
}

export function placeKingShadows(
  svg: SVGSVGElement,
  layout: KingCinematicLayout,
) {
  const nodes = svg.querySelectorAll<SVGEllipseElement>(
    "ellipse[data-king-shadow]",
  );
  const geometry = kingShadowGeometry(layout);
  geometry.forEach((shadow, index) => {
    const node = nodes[index];
    if (!node) return;
    node.setAttribute("cx", shadow.x.toFixed(2));
    node.setAttribute("cy", shadow.y.toFixed(2));
    node.setAttribute("rx", shadow.rx.toFixed(2));
    node.setAttribute("ry", shadow.ry.toFixed(2));
    node.setAttribute("opacity", shadow.opacity.toFixed(2));
  });
  svg.style.opacity = layout.cinematic.shadowOpacity.toFixed(3);
}
