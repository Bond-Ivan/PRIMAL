import { useState } from "react";
import { comparisonArtwork, comparisonGeometry } from "./assets";
import styles from "./Exploration.module.scss";

const geometry = comparisonGeometry();
const ground = 6;
const referenceX = 27;

function Silhouette({
  src,
  fallback,
  x,
  y,
  width,
  height,
}: {
  src: string;
  fallback: string;
  x: number;
  y: number;
  width: number;
  height: number;
}) {
  return (
    <image
      href={src}
      x={x}
      y={y}
      width={width}
      height={height}
      preserveAspectRatio="xMinYMin meet"
      onError={(event) => event.currentTarget.setAttribute("href", fallback)}
    />
  );
}

export function ScaleComparison() {
  const [mode, setMode] = useState<"human" | "bus">("human");
  return (
    <div className={styles.scalePanel} data-scale-mode={mode}>
      <p className={styles.panelEyebrow} data-reveal>
        COMPARE SCALE / CHAPTER 01
      </p>
      <h3 data-reveal>How big was a giant?</h3>
      <p className={styles.panelSubhead} data-reveal>
        <em>Diplodocus carnegii</em> · Representative Jurassic sauropod
      </p>
      <div
        className={styles.modeSwitch}
        role="group"
        aria-label="Reference object"
        data-reveal
      >
        <button
          type="button"
          aria-pressed={mode === "human"}
          onClick={() => setMode("human")}
        >
          Human
        </button>
        <button
          type="button"
          aria-pressed={mode === "bus"}
          onClick={() => setMode("bus")}
        >
          Bus
        </button>
      </div>
      <div className={styles.scaleChart} data-reveal>
        <div className={styles.chartKicker}>SHARED METRIC SCALE / 0—40 M</div>
        <svg
          viewBox="-1 0 42 9.2"
          role="img"
          aria-label={`Shared 0 to 40 metre scale on one ground line. Diplodocus length 26 metres. ${mode === "human" ? "Human height 1.75 metres" : "Reference bus length 12 metres"}.`}
          data-scale-chart
        >
          <line
            x1="0"
            x2="40"
            y1={ground}
            y2={ground}
            className={styles.groundLine}
          />
          <Silhouette
            src={comparisonArtwork.diplodocus.src}
            fallback={comparisonArtwork.diplodocus.original}
            x={0}
            y={ground - geometry.dinosaur.height}
            width={geometry.dinosaur.width}
            height={geometry.dinosaur.height}
          />
          <line
            x1="0"
            x2="26"
            y1="6.48"
            y2="6.48"
            className={styles.measureLine}
          />
          {[0, 26].map((x) => (
            <line
              key={x}
              x1={x}
              x2={x}
              y1="6.24"
              y2="6.72"
              className={styles.measureLine}
            />
          ))}
          <g
            className={
              mode === "human"
                ? styles.referenceVisible
                : styles.referenceHidden
            }
          >
            <Silhouette
              src={comparisonArtwork.human.src}
              fallback={comparisonArtwork.human.original}
              x={referenceX + 0.3}
              y={ground - geometry.human.height}
              width={geometry.human.width}
              height={geometry.human.height}
            />
            <line
              x1={referenceX + 1.1}
              x2={referenceX + 1.1}
              y1={ground - 1.75}
              y2={ground}
              className={styles.measureLine}
            />
            {[ground - 1.75, ground].map((y) => (
              <line
                key={y}
                x1={referenceX + 0.88}
                x2={referenceX + 1.32}
                y1={y}
                y2={y}
                className={styles.measureLine}
              />
            ))}
          </g>
          <g
            className={
              mode === "bus" ? styles.referenceVisible : styles.referenceHidden
            }
          >
            <Silhouette
              src={comparisonArtwork.bus.src}
              fallback={comparisonArtwork.bus.original}
              x={referenceX}
              y={ground - geometry.bus.height}
              width={geometry.bus.width}
              height={geometry.bus.height}
            />
            <line
              x1={referenceX}
              x2={referenceX + 12}
              y1="6.48"
              y2="6.48"
              className={styles.measureLine}
            />
            {[referenceX, referenceX + 12].map((x) => (
              <line
                key={x}
                x1={x}
                x2={x}
                y1="6.24"
                y2="6.72"
                className={styles.measureLine}
              />
            ))}
          </g>
          <line x1="0" x2="40" y1="8" y2="8" className={styles.rulerLine} />
          {[0, 5, 10, 15, 20, 25, 30, 35, 40].map((x) => (
            <line
              key={x}
              x1={x}
              x2={x}
              y1="7.78"
              y2="8.22"
              className={styles.rulerLine}
            />
          ))}
        </svg>
        <div className={styles.scaleTicks} aria-hidden="true">
          {[0, 5, 10, 15, 20, 25, 30, 35, 40].map((x) => (
            <span key={x}>{x}</span>
          ))}
          <span className={styles.tickUnit}>m</span>
        </div>
      </div>
      <p className={styles.scaleLegend} data-reveal>
        <span>26 m · Diplodocus length</span>
        <span>
          {mode === "human" ? "1.75 m · human height" : "12 m · bus length"}
        </span>
      </p>
      <p className={styles.scaleExplanation} data-reveal>
        {mode === "human"
          ? "The upper length estimate is approximately 15 times the reference human height."
          : "A Diplodocus could reach approximately 2.2 times the length of a standard 12-metre city bus."}
      </p>
      <p className={styles.scaleFootnote} data-reveal>
        Shared metric scale. Artistic reconstructions.
      </p>
      <a
        className={styles.sourceLink}
        href="https://www.nhm.ac.uk/discover/dippy.html"
        target="_blank"
        rel="noreferrer"
        data-reveal
      >
        Source: Natural History Museum
      </a>
    </div>
  );
}
