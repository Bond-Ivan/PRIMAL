import { sceneArt } from "./mobileArt";
import type { CSSProperties } from "react";
import { useNearViewport } from "../hooks/useNearViewport";
import styles from "./InterChapterTransition.module.scss";

// The bridge occupies no document height. Each atmosphere spans both existing
// sections, so their scroll ranges, sticky viewports and scene cameras remain intact.
export const interChapterTransitions = [
  {
    id: "01-02",
    from: "dawn-of-titans",
    to: "the-ancient-forest",
    kind: "forest-mist",
    height: "24svh",
    upper: "46 62 48",
    middle: "76 98 74",
    lower: "30 61 46",
    light: "159 161 116",
    texture: "/assets-optimized/scene-02/s02-forest-entrance-base.webp",
  },
  {
    id: "02-03",
    from: "the-ancient-forest",
    to: "masters-of-the-sky",
    kind: "canopy-cloud",
    height: "34svh",
    upper: "93 122 105",
    middle: "150 172 168",
    lower: "62 82 99",
    light: "210 214 191",
    texture: "/assets-optimized/scene-03/s03-clouds-near.webp",
  },
  {
    id: "03-04",
    from: "masters-of-the-sky",
    to: "river-of-armor",
    kind: "low-cloud",
    height: "30svh",
    upper: "75 91 103",
    middle: "126 147 140",
    lower: "65 95 79",
    light: "185 198 184",
    texture: "/assets-optimized/scene-03/s03-clouds-mid.webp",
  },
  {
    id: "04-05",
    from: "river-of-armor",
    to: "into-the-depths",
    kind: "water-depth",
    height: "26svh",
    upper: "12 77 78",
    middle: "21 105 118",
    lower: "5 70 94",
    light: "92 174 174",
    texture: "/source-library/assets/atmosphere/underwater-light-rays.png",
  },
  {
    id: "05-06",
    from: "into-the-depths",
    to: "the-king-of-the-cretaceous",
    kind: "ash-montage",
    height: "34svh",
    upper: "8 52 70",
    middle: "46 52 55",
    lower: "102 57 43",
    light: "177 106 67",
    texture: "/source-library/assets/atmosphere/ash-cold.png",
  },
] as const;

export type InterChapterTransitionConfig =
  (typeof interChapterTransitions)[number];

export function InterChapterTransition({
  transition,
}: {
  transition: InterChapterTransitionConfig;
}) {
  const { ref, near } = useNearViewport<HTMLSpanElement>();
  const variables = {
    "--bridge-height": transition.height,
    "--bridge-upper": transition.upper,
    "--bridge-middle": transition.middle,
    "--bridge-lower": transition.lower,
    "--bridge-light": transition.light,
    "--bridge-texture": `url("${sceneArt(transition.texture)}")`,
  } as CSSProperties;
  return (
    <div
      className={styles.bridge}
      style={variables}
      data-interchapter-transition={transition.id}
      data-from={transition.from}
      data-to={transition.to}
      data-kind={transition.kind}
      aria-hidden="true"
    >
      <div className={styles.atmosphere} data-near={near} />
      <span ref={ref} className={styles.loadSentinel} />
      {near && <div className={styles.texture} />}
      <div className={styles.light} />
    </div>
  );
}
