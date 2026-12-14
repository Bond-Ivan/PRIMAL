import styles from "../dawn/exploration/Exploration.module.scss";

// UCMP's mounted Pteranodon ingens is a composite with an approximately 22 ft span.
export const referenceSpanMetres = 6.7;
export const referenceHumanMetres = 1.75;

export function SkyScaleComparison() {
  return (
    <div className={styles.scalePanel} data-scale-mode="human">
      <p className={styles.panelEyebrow} data-reveal>
        COMPARE SCALE / CHAPTER 03
      </p>
      <h3 data-reveal>A wingspan across the sky</h3>
      <p className={styles.panelSubhead} data-reveal>
        <em>Pteranodon ingens</em> museum composite · approximate reference
      </p>
      <div className={styles.scaleChart} data-reveal>
        <div className={styles.chartKicker}>SHARED METRIC SCALE / 0—8 M</div>
        <svg
          viewBox="0 0 8 4.5"
          role="img"
          aria-label="Shared metric scale. Pteranodon museum composite wingspan about 6.7 metres horizontally. Reference human height 1.75 metres vertically."
          data-scale-chart
        >
          <line
            x1="0.4"
            y1="3.7"
            x2="7.6"
            y2="3.7"
            className={styles.groundLine}
          />
          <path
            d="M0.4 1.4 Q2.3 1.2 3.7 1.6 L4.1 1.53 Q5.5 1.2 7.1 1.4 Q5.6 1.7 4.15 1.75 L4 2.05 L3.85 1.75 Q2.5 1.7 0.4 1.4Z"
            fill="#d7c392"
            opacity=".9"
          />
          <circle cx="6.9" cy="2.14" r=".13" fill="#eee6d5" />
          <path
            d="M6.9 2.27 L6.9 3.12 M6.9 2.51 L6.63 2.85 M6.9 2.51 L7.17 2.85 M6.9 3.12 L6.7 3.7 M6.9 3.12 L7.1 3.7"
            fill="none"
            stroke="#eee6d5"
            strokeWidth=".08"
            strokeLinecap="round"
          />
          <line
            x1=".4"
            y1="2.25"
            x2={0.4 + referenceSpanMetres}
            y2="2.25"
            className={styles.measureLine}
          />
          <line
            x1="7.45"
            y1={3.7 - referenceHumanMetres}
            x2="7.45"
            y2="3.7"
            className={styles.measureLine}
          />
          <line x1="0" x2="8" y1="4.1" y2="4.1" className={styles.rulerLine} />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((tick) => (
            <line
              key={tick}
              x1={tick}
              x2={tick}
              y1="4"
              y2="4.25"
              className={styles.rulerLine}
            />
          ))}
        </svg>
        <div className={styles.scaleTicks} aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
          <span className={styles.tickUnit}>m</span>
        </div>
      </div>
      <p className={styles.scaleLegend} data-reveal>
        <span>≈ 6.7 m · horizontal wingspan</span>
        <span>1.75 m · reference human height</span>
      </p>
      <p className={styles.scaleExplanation} data-reveal>
        Both dimensions use the same metre scale. The wing silhouette is
        schematic; it is not a measurement of the illustrated animal.
      </p>
      <p className={styles.scaleFootnote} data-reveal>
        UCMP's display specimen combines fossils from several individuals. The
        source reports a span of about 22 feet (about 6.7 m).
      </p>
      <a
        className={styles.sourceLink}
        href="https://ucmp.berkeley.edu/diapsids/pterosauria.html"
        target="_blank"
        rel="noreferrer"
        data-reveal
      >
        Source: University of California Museum of Paleontology · Pterosauria
      </a>
    </div>
  );
}
