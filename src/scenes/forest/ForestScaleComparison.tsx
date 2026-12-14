import { useState } from "react";
import { comparisonArtwork } from "../dawn/exploration/assets";
import styles from "../dawn/exploration/Exploration.module.scss";

const dryo = { width: 4, height: (4 * 701) / 2103 };
const human = { width: (1.75 * 123) / 708, height: 1.75 };
const diplodocus = { width: 26, height: (26 * 386) / 2130 };

export function ForestScaleComparison() {
  const [mode, setMode] = useState<"human" | "diplodocus">("human");
  const isHuman = mode === "human";
  const max = isHuman ? 6 : 35;
  const ground = isHuman ? 3.1 : 6.4;
  const height = isHuman ? 4.1 : 8.4;
  const otherX = isHuman ? 4.8 : 8;
  const other = isHuman ? human : diplodocus;
  const ticks = isHuman
    ? [0, 1, 2, 3, 4, 5, 6]
    : [0, 5, 10, 15, 20, 25, 30, 35];
  return (
    <div className={styles.scalePanel} data-scale-mode={mode}>
      <p className={styles.panelEyebrow} data-reveal>
        COMPARE SCALE / CHAPTER 02
      </p>
      <h3 data-reveal>Not every dinosaur was a giant.</h3>
      <p className={styles.panelSubhead} data-reveal>
        <em>Dryosaurus</em> · Late Jurassic ornithopod
      </p>
      <div
        className={styles.modeSwitch}
        role="group"
        aria-label="Reference object"
        data-reveal
      >
        <button
          type="button"
          aria-pressed={isHuman}
          onClick={() => setMode("human")}
        >
          Human
        </button>
        <button
          type="button"
          aria-pressed={!isHuman}
          onClick={() => setMode("diplodocus")}
        >
          Diplodocus
        </button>
      </div>
      <div className={styles.scaleChart} data-reveal>
        <div className={styles.chartKicker}>
          SHARED METRIC SCALE / 0—{max} M
        </div>
        <svg
          viewBox={`-0.2 0 ${max + 0.4} ${height}`}
          role="img"
          aria-label={`Shared 0 to ${max} metre scale. Dryosaurus length 4 metres. ${isHuman ? "Human height 1.75 metres" : "Diplodocus length 26 metres"}.`}
          data-scale-chart
        >
          <line
            x1={0}
            x2={max}
            y1={ground}
            y2={ground}
            className={styles.groundLine}
          />
          <image
            href="/assets-optimized/scene-02/s02-compare-dryosaurus.webp"
            x={0}
            y={ground - dryo.height}
            width={dryo.width}
            height={dryo.height}
            preserveAspectRatio="xMinYMin meet"
          />
          <image
            href={
              isHuman
                ? comparisonArtwork.human.src
                : comparisonArtwork.diplodocus.src
            }
            x={otherX}
            y={ground - other.height}
            width={other.width}
            height={other.height}
            preserveAspectRatio="xMinYMin meet"
          />
          <line
            x1={0}
            x2={4}
            y1={ground + 0.32}
            y2={ground + 0.32}
            className={styles.measureLine}
          />
          <line
            x1={otherX}
            x2={otherX + other.width}
            y1={ground + 0.32}
            y2={ground + 0.32}
            className={styles.measureLine}
          />
          <line
            x1={0}
            x2={max}
            y1={height - 0.42}
            y2={height - 0.42}
            className={styles.rulerLine}
          />
          {ticks.map((tick) => (
            <line
              key={tick}
              x1={tick}
              x2={tick}
              y1={height - 0.62}
              y2={height - 0.2}
              className={styles.rulerLine}
            />
          ))}
        </svg>
        <div className={styles.scaleTicks} aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
          <span className={styles.tickUnit}>m</span>
        </div>
      </div>
      <p className={styles.scaleLegend} data-reveal>
        <span>4 m · Dryosaurus length</span>
        <span>
          {isHuman ? "1.75 m · human height" : "26 m · Diplodocus length"}
        </span>
      </p>
      <p className={styles.scaleExplanation} data-reveal>
        {isHuman
          ? "At around four metres in length, Dryosaurus was relatively small compared with the giant sauropods of the Jurassic. Its estimated length is approximately 2.3 times the reference human height."
          : "The 26-metre upper length estimate for Diplodocus is about 6.5 times the estimated length of Dryosaurus."}
      </p>
      <p className={styles.scaleFootnote} data-reveal>
        Shared metric scale. Artistic reconstructions. Approximate dimensions.
      </p>
      <a
        className={styles.sourceLink}
        href="https://www.nhm.ac.uk/discover/dino-directory/dryosaurus.html"
        target="_blank"
        rel="noreferrer"
        data-reveal
      >
        Source: Natural History Museum · Dryosaurus
      </a>
      <a
        className={styles.sourceLink}
        href="https://www.nhm.ac.uk/discover/dippy.html"
        target="_blank"
        rel="noreferrer"
        data-reveal
      >
        Source: Natural History Museum · Diplodocus
      </a>
    </div>
  );
}
