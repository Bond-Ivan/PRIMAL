# Pterosaur rig mapping

All coordinates below are authoring points in the shared **2172 × 1764 px** animation canvas. The original 2172 × 724 master, body and GLIDE wings are placed at **(0, 520)**. UP, DOWN and shadow references are already 2172 × 1764 and receive no extra offset. No asset is independently cropped or centered. The points were registered against the cleaned alpha bounds and reduced overlays of the master, body and six wing references. They are artistic articulation points on the supplied three-quarter-view raster, not anatomical measurements of a living animal.

| Side  | Shoulder    | Elbow       | Wrist       | Wingtip      | GLIDE alpha bounds in source 2172 × 724 |
| ----- | ----------- | ----------- | ----------- | ------------ | --------------------------------------- |
| Left  | (1051, 898) | (843, 813)  | (641, 604)  | (14, 744)    | x14–1051, y15–563                       |
| Right | (1051, 908) | (1375, 830) | (1687, 752) | (2160, 1060) | x1051–2160, y218–561                    |

The wings meet along source x1051, at different shoulder heights. The body spans x743–1538 and hides both roots. The left wing is broad and rises sharply toward the wrist; the right wing is shorter in projected depth and its GLIDE tip curves downward. The two maps therefore use separate landmarks and offsets, with no mirroring.

| Side  | UP elbow    | UP wrist    | UP tip      | DOWN elbow  | DOWN wrist   | DOWN tip     |
| ----- | ----------- | ----------- | ----------- | ----------- | ------------ | ------------ |
| Left  | (854, 724)  | (710, 397)  | (174, 304)  | (840, 870)  | (668, 797)   | (70, 1167)   |
| Right | (1392, 792) | (1660, 634) | (2002, 513) | (1367, 866) | (1670, 1051) | (2085, 1450) |

The UP/DOWN points guide the mesh trajectory and silhouette. They are not sampled as runtime texture frames. The supplied pose PNGs do not contain a machine-readable UV correspondence to GLIDE, so UV identity is not assumed. Both runtime meshes sample their own unchanged GLIDE texture at fixed UVs throughout the cycle. The left mesh covers source x0–1051 and the right x1051–2172, with source y0–724 mapped to animation y520–1244. Transparency outside the wing silhouette makes the rectangular topology invisible.

Each wing has a 25 × 13 vertex grid (325 vertices, 576 triangles). The shoulder-to-elbow region stays registered to the body image; the distal wing rotates around its fixed elbow. Wrist and tip reference directions interpolate with smooth cubic segments, while distance from the elbow is preserved. The reference angle is limited to 55% in the mesh, and the normal flight cycle reaches at most 65% of that movement. Residual distal membrane displacement is at most 4 authoring pixels. The body is drawn above both fixed roots. A positive triangle-area check over theoretical deflection −1…1 guards against inversion. Static body points reserved for future chapter interactions: crest (1185, 555), beak (1534, 780), torso (1090, 920). `deformPoint()` provides current local wing landmarks; `silhouette()` combines the current wings and body into a black alpha canvas on request. The clean shadow PNG remains an unchanged GLIDE fallback reference for Stage 4.4.
