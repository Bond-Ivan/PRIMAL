import type { KingTextureId } from "./layout.mjs";

const root = "/assets-optimized/scene-06";

export const kingLayers: ReadonlyArray<{
  id: KingTextureId;
  src: string;
  width: number;
  height: number;
  order: number;
}> = [
  {
    id: "base",
    src: `${root}/s06-volcanic-base.webp`,
    width: 1672,
    height: 941,
    order: 0,
  },
  {
    id: "smoke",
    src: `${root}/s06-volcanic-smoke-rig.webp`,
    width: 1342,
    height: 1648,
    order: 1,
  },
  {
    id: "volcano",
    src: `${root}/s06-volcano-master.webp`,
    width: 1717,
    height: 916,
    order: 2,
  },
  {
    id: "distant",
    src: `${root}/s06-rocks-distant.webp`,
    width: 1914,
    height: 822,
    order: 3,
  },
  {
    id: "mid",
    src: `${root}/s06-rocks-midground.webp`,
    width: 1914,
    height: 822,
    order: 4,
  },
  {
    id: "master",
    src: `${root}/s06-trex-master.webp`,
    width: 2106,
    height: 1014,
    order: 6,
  },
  {
    id: "closeup",
    src: `${root}/s06-trex-closeup.webp`,
    width: 1736,
    height: 1021,
    order: 6,
  },
  {
    id: "ferns",
    src: `${root}/s06-foreground-ferns.webp`,
    width: 1448,
    height: 1086,
    order: 7,
  },
  {
    id: "boulders",
    src: `${root}/s06-foreground-boulders.webp`,
    width: 1448,
    height: 1086,
    order: 8,
  },
  {
    id: "tree",
    src: `${root}/s06-foreground-tree.webp`,
    width: 1448,
    height: 1086,
    order: 9,
  },
  {
    id: "reveal",
    src: `${root}/s06-main-reveal-rock.webp`,
    width: 1086,
    height: 1448,
    order: 10,
  },
];
