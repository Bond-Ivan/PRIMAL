import styles from "../dawn/exploration/Exploration.module.scss";
import ocean from "./Ocean.module.scss";

// Every coordinate in the chart is a metre on both axes.
export const oceanReferenceLengthMetres = 12;
export const oceanReferenceHumanMetres = 1.75;
const ground = 4.6;
const start = 0.2;
const end = start + oceanReferenceLengthMetres;

const bodyOutline =
  "M0 2.27 C0.31 2.16 0.72 2.08 1.18 2.03 C1.66 1.92 2.08 1.93 2.48 1.81 C3.22 1.43 4.07 1.22 4.96 1.27 C5.86 1.3 6.55 1.59 7.16 1.8 C7.82 2.01 8.58 2.04 9.31 1.91 C10.23 1.74 10.88 1.17 11.58 0.51 C11.8 0.28 11.95 0.18 12 0.19 C11.84 0.77 11.68 1.3 11.55 1.94 C11.74 2.58 11.89 3.12 11.98 3.55 C11.55 3.45 11.2 3.2 10.86 2.88 C10.36 2.48 9.78 2.3 9.18 2.37 C8.37 2.47 7.69 2.65 6.91 2.94 C6.11 3.24 5.26 3.4 4.41 3.34 C3.68 3.29 3.02 3.1 2.46 2.82 C1.66 2.86 0.98 2.74 0.4 2.63 C0.14 2.57 0.03 2.5 0 2.27 Z";

function MosasaurProfile() {
  return (
    <g
      className={ocean.scaleAnimal}
      transform={`translate(${start} 0)`}
      data-ocean-silhouette="mosasaur"
      aria-label="Anatomical profile illustration of a twelve metre large mosasaur"
    >
      <defs>
        <linearGradient
          id="oceanMosasaurGold"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0" stopColor="#decda2" />
          <stop offset="0.48" stopColor="#c8ae79" />
          <stop offset="1" stopColor="#8e7650" />
        </linearGradient>
        <linearGradient id="oceanFlipperGold" x1="0" y1="0" x2="0.75" y2="1">
          <stop offset="0" stopColor="#dac18c" />
          <stop offset="1" stopColor="#8f7851" />
        </linearGradient>
        <pattern
          id="oceanScaleTexture"
          width="0.24"
          height="0.18"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0.03 0.11 Q0.12 0.04 0.21 0.11"
            fill="none"
            stroke="#4b4a3d"
            strokeWidth="0.012"
            opacity="0.32"
          />
        </pattern>
        <clipPath id="oceanBodyClip">
          <path d={bodyOutline} />
        </clipPath>
      </defs>
      {/* The two far paddles sit behind the body and are narrower in profile. */}
      <path
        className={ocean.scaleFarFlipper}
        d="M3.69 2.81 C3.49 3.09 3.13 3.54 2.79 4.05 C2.72 4.17 2.83 4.23 2.95 4.19 C3.42 4.03 3.85 3.51 4.21 2.96 Z"
      />
      <path
        className={ocean.scaleFarFlipper}
        d="M7.28 2.77 C7.33 3.07 7.52 3.47 7.83 3.87 C7.94 3.96 8.09 3.95 8.11 3.82 C8.13 3.51 7.86 3.05 7.72 2.7 Z"
      />
      <path
        className={ocean.scaleBody}
        d={bodyOutline}
        fill="url(#oceanMosasaurGold)"
      />
      <path
        clipPath="url(#oceanBodyClip)"
        d="M2.39 2.56 C3.2 2.67 3.75 2.86 4.55 2.91 C5.45 3.02 6.34 2.89 7.25 2.56 C8.17 2.29 9.18 2.14 10.4 2.35 L10.7 3.8 H2.2 Z"
        fill="#74674f"
        opacity="0.35"
      />
      <path
        clipPath="url(#oceanBodyClip)"
        d={bodyOutline}
        fill="url(#oceanScaleTexture)"
        opacity="0.52"
      />
      {/* A separate lower jaw leaves a restrained open-mouth gap. */}
      <path
        className={ocean.scaleLowerJaw}
        d="M0.11 2.7 C0.51 2.79 1.1 2.8 1.57 2.77 C1.97 2.75 2.24 2.76 2.54 2.82 C2.26 3.08 1.77 3.17 1.27 3.16 C0.73 3.15 0.34 3.04 0.12 2.86 C0.05 2.8 0.04 2.74 0.11 2.7 Z"
      />
      {/* The near paddles show the broad, tapered swimming surfaces. */}
      <path
        className={ocean.scaleNearFlipper}
        d="M4.58 3.13 C4.7 3.47 4.84 3.95 5.16 4.34 C5.42 4.54 5.75 4.48 5.77 4.3 C5.66 3.85 5.43 3.43 5.18 3.05 Z"
        fill="url(#oceanFlipperGold)"
      />
      <path
        className={ocean.scaleNearFlipper}
        d="M7.29 2.78 C7.48 3.08 7.89 3.47 8.33 3.77 C8.54 3.91 8.8 3.83 8.75 3.68 C8.58 3.28 8.08 2.91 7.72 2.66 Z"
        fill="url(#oceanFlipperGold)"
      />
      <path
        className={ocean.scaleLine}
        d="M0.08 2.41 C0.72 2.45 1.42 2.46 2.38 2.62 M2.48 1.85 C2.75 2.05 2.9 2.33 2.89 2.67 M2.91 1.77 C3.09 2.1 3.13 2.39 3.06 2.7 M3.21 1.62 C3.36 1.95 3.41 2.25 3.36 2.56 M9.2 2.37 C10.02 2.24 10.76 2.02 11.43 1.79"
      />
      <path
        className={ocean.scaleLine}
        d="M4.7 3.24 C4.89 3.35 5.05 3.39 5.24 3.31 M7.39 2.87 C7.6 3 7.77 3.02 7.92 2.92"
        opacity="0.7"
      />
      <path
        className={ocean.scaleLine}
        d="M0.39 2.76 C0.95 2.87 1.58 2.9 2.2 2.79"
        opacity="0.7"
      />
      {Array.from({ length: 12 }, (_, index) => {
        const x = 0.27 + index * 0.16;
        const height = index < 3 ? 0.055 : index < 9 ? 0.09 : 0.06;
        return (
          <path
            key={index}
            className={ocean.scaleTooth}
            d={`M${x} 2.48 l0.045 ${height} l0.052 -${height - 0.015} Z`}
          />
        );
      })}
      <ellipse
        className={ocean.scaleEye}
        cx="1.91"
        cy="2.13"
        rx="0.055"
        ry="0.044"
      />
      <path
        className={ocean.scaleLine}
        d="M1.69 2.12 Q1.91 2.04 2.11 2.13 M0.65 2.25 l0.12 -0.02"
      />
    </g>
  );
}

export function OceanScaleComparison() {
  return (
    <div
      className={`${styles.scalePanel} ${styles.riverScalePanel}`}
      data-ocean-scale
    >
      <p className={styles.panelEyebrow} data-reveal>
        COMPARE SCALE / CHAPTER 05
      </p>
      <h3 data-reveal>Measure the Leviathan</h3>
      <p className={styles.panelSubhead} data-reveal>
        A representative large-mosasaur guide · one shared metric ruler
      </p>
      <div className={styles.scaleChart} data-reveal>
        <div className={styles.chartKicker}>SHARED METRIC SCALE / 0—14 M</div>
        <svg
          viewBox="-0.35 0 14.8 5.65"
          role="img"
          aria-label="A twelve metre large-mosasaur profile next to a 1.75 metre reference human. One metre has the same scale horizontally and vertically."
          data-scale-chart
        >
          <line
            x1="0"
            x2="14"
            y1={ground}
            y2={ground}
            className={styles.groundLine}
          />
          <MosasaurProfile />
          <image
            href="/assets-optimized/scene-04/s04-human-silhouette.webp"
            x="12.8"
            y={ground - oceanReferenceHumanMetres}
            width={(oceanReferenceHumanMetres * 123) / 708}
            height={oceanReferenceHumanMetres}
            preserveAspectRatio="xMinYMax meet"
            data-ocean-human
          />
          <line
            x1={start}
            x2={end}
            y1="4.87"
            y2="4.87"
            className={styles.measureLine}
          />
          {[start, end].map((x) => (
            <line
              key={x}
              x1={x}
              x2={x}
              y1="4.78"
              y2="4.98"
              className={styles.measureLine}
            />
          ))}
          <line
            x1="0"
            x2="14"
            y1="5.18"
            y2="5.18"
            className={styles.rulerLine}
          />
          {[0, 2, 4, 6, 8, 10, 12, 14].map((n) => (
            <g key={n}>
              <line
                x1={n}
                x2={n}
                y1="5.08"
                y2="5.27"
                className={styles.rulerLine}
              />
              <text
                x={n}
                y="5.54"
                textAnchor="middle"
                fill="#e8d9b5"
                fontSize="0.3"
                fontFamily="sans-serif"
              >
                {n}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p className={styles.scaleLegend} data-reveal>
        <span>12 m · representative large-mosasaur guide</span>
        <span>1.75 m · reference human height</span>
      </p>
      <p className={styles.scaleExplanation} data-reveal>
        This profile is an anatomical illustration, not a measurement of the
        foreshortened animal in the scene. Both figures use the same metre
        scale. The Natural History Museum, London, discusses estimates for{" "}
        <em>Mosasaurus hoffmannii</em> from about 11–12 m to as much as 17–18 m.
        The 12 m guide is representative, not an established maximum. Incomplete
        fossils and reconstruction methods leave real uncertainty.
      </p>
      <div className={ocean.scaleSources} data-reveal>
        <a
          className={styles.sourceLink}
          href="https://www.nhm.ac.uk/discover/what-is-a-mosasaur.html"
          target="_blank"
          rel="noreferrer"
        >
          Source: Natural History Museum, London
        </a>
        <a
          className={styles.sourceLink}
          href="https://doi.org/10.1098/rsbl.2025.0374"
          target="_blank"
          rel="noreferrer"
        >
          Body-length methods: Biology Letters (2025)
        </a>
      </div>
    </div>
  );
}
