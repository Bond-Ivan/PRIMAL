import styles from "../dawn/exploration/Exploration.module.scss";

export const kingReferenceLengthMetres = 12;
export const kingReferenceHumanMetres = 1.75;
export const kingVisibleBounds = [94, 200, 1982, 868] as const;
const profileWidth = 2074;
const profileHeight = 982;
const pxPerMetre =
  (kingVisibleBounds[2] - kingVisibleBounds[0]) / kingReferenceLengthMetres;
const ground = 5;
const nose = 0.3;
const imageX = nose - kingVisibleBounds[0] / pxPerMetre;
const imageY = ground - kingVisibleBounds[3] / pxPerMetre;

export function KingScaleComparison() {
  return (
    <div
      className={`${styles.scalePanel} ${styles.riverScalePanel}`}
      data-king-scale
    >
      <p className={styles.panelEyebrow}>COMPARE SCALE / CHAPTER 06</p>
      <h3>Measure the Last King</h3>
      <p className={styles.panelSubhead}>
        A large adult T. rex guide · one shared metric ruler
      </p>
      <div className={styles.scaleChart}>
        <div className={styles.chartKicker}>SHARED METRIC SCALE / 0—14 M</div>
        <svg
          viewBox="-0.4 -0.7 14.8 6.5"
          role="img"
          aria-label="A twelve metre Tyrannosaurus profile beside a 1.75 metre reference human at the same scale"
          data-scale-chart
        >
          <line
            x1="0"
            x2="14"
            y1={ground}
            y2={ground}
            className={styles.groundLine}
          />
          <image
            href="/assets-optimized/scene-06/s06-trex-scale-profile.webp"
            x={imageX}
            y={imageY}
            width={profileWidth / pxPerMetre}
            height={profileHeight / pxPerMetre}
            preserveAspectRatio="xMinYMin meet"
            data-king-profile
          />
          <image
            href="/assets-optimized/scene-04/s04-human-silhouette.webp"
            x="12.9"
            y={ground - kingReferenceHumanMetres}
            width={(kingReferenceHumanMetres * 123) / 708}
            height={kingReferenceHumanMetres}
            preserveAspectRatio="xMinYMax meet"
            data-king-human
          />
          <line
            x1={nose}
            x2={nose + kingReferenceLengthMetres}
            y1="5.22"
            y2="5.22"
            className={styles.measureLine}
          />
          <line
            x1="0"
            x2="14"
            y1="5.45"
            y2="5.45"
            className={styles.rulerLine}
          />
          {[0, 2, 4, 6, 8, 10, 12, 14].map((n) => (
            <g key={n}>
              <line
                x1={n}
                x2={n}
                y1="5.38"
                y2="5.54"
                className={styles.rulerLine}
              />
              <text
                x={n}
                y="5.76"
                textAnchor="middle"
                fill="#e8d9b5"
                fontSize="0.27"
                fontFamily="sans-serif"
              >
                {n}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p className={styles.scaleLegend}>
        <span>12.0 m · large adult T. rex guide</span>
        <span>1.75 m · reference human</span>
      </p>
      <p className={styles.scaleExplanation}>
        Both figures use the same pixels per metre and rest on one ground line.
        The dinosaur length is mapped to the measured visible silhouette,
        excluding transparent image margins. Its resulting height follows the
        artwork proportions; it is not a separate fossil measurement. This is an
        approximate reconstruction, not a maximum size for the species.
      </p>
      <a
        className={styles.sourceLink}
        href="https://www.nhm.ac.uk/discover/dino-directory/tyrannosaurus.html"
        target="_blank"
        rel="noreferrer"
      >
        Source: Natural History Museum · Tyrannosaurus
      </a>
    </div>
  );
}
