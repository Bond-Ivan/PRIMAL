import { useState } from "react";
import styles from "../dawn/exploration/Exploration.module.scss";
import type { NoteId } from "../dawn/exploration/content";

const humanHeight = 1.75;
const ground = 4.5;
const subjects = {
  triceratops: {
    id: "s04-triceratops-scale" as NoteId,
    name: "Triceratops",
    length: 9,
    note: "Representative approximate body length. The drinking illustration is foreshortened and cannot be measured from pixels.",
    source: "https://www.nhm.ac.uk/discover/dino-directory/triceratops.html",
    sourceLabel: "Natural History Museum · Triceratops",
  },
  crocodilian: {
    id: "s04-crocodilian-scale" as NoteId,
    name: "Deinosuchus reference",
    length: 10,
    note: "Illustrative large-crocodilian reference. Deinosuchus estimates vary; this is not the measured size or taxonomic identity of the pictured head.",
    source: "https://doi.org/10.1080/02724634.2020.1767638",
    sourceLabel: "Cossette and Brochu · 2020",
  },
} as const;

// Side-profile vector derived from the existing crocodilian reference.
// One thousand horizontal units map to the 10 m reference length.
function CrocodilianSilhouette() {
  return (
    <g
      className={styles.riverCrocodilian}
      transform={`translate(0 ${ground - 2.25}) scale(0.01)`}
      data-river-silhouette="crocodilian"
    >
      <path d="M0 139 C58 128 136 108 224 89 C293 74 352 65 410 67 C475 50 547 54 618 68 L689 76 C736 72 766 59 816 58 L922 76 Q962 80 991 98 Q1007 113 989 125 L867 133 L985 144 Q1004 154 983 163 Q936 169 849 157 L768 150 Q724 163 690 172 L669 218 Q666 225 649 225 L615 225 L606 177 L552 177 L535 220 Q532 225 512 225 L474 225 L469 179 L408 172 L383 222 Q380 227 359 227 L320 227 L318 171 L279 166 L253 214 Q248 221 230 221 L195 221 L207 164 C142 164 71 151 0 139 Z" />
      <path d="M693 77 L710 66 L726 78 L742 65 L760 74 L777 60 L798 67 L817 58" />
      <path d="M863 133 Q922 139 979 144" />
      <circle cx="820" cy="91" r="5" />
    </g>
  );
}

export function RiverScaleComparison({
  initial,
  onChoose,
  allowSwitch = true,
}: {
  initial: "triceratops" | "crocodilian";
  onChoose: (id: NoteId) => void;
  allowSwitch?: boolean;
}) {
  const [subject, setSubject] = useState(initial);
  const item = subjects[subject];
  const choose = (next: typeof subject) => {
    setSubject(next);
    onChoose(subjects[next].id);
  };
  return (
    <div
      className={`${styles.scalePanel} ${styles.riverScalePanel}`}
      data-river-scale={subject}
    >
      <p className={styles.panelEyebrow} data-reveal>
        COMPARE SCALE / CHAPTER 04
      </p>
      <h3 data-reveal>Measure the river giants</h3>
      <p className={styles.panelSubhead} data-reveal>
        A shared metric ruler · representative fossil estimates
      </p>
      {allowSwitch && (
        <div
          className={styles.modeSwitch}
          role="group"
          aria-label="River animal"
          data-reveal
        >
          <button
            type="button"
            aria-pressed={subject === "triceratops"}
            onClick={() => choose("triceratops")}
          >
            Triceratops
          </button>
          <button
            type="button"
            aria-pressed={subject === "crocodilian"}
            onClick={() => choose("crocodilian")}
          >
            Crocodilian
          </button>
        </div>
      )}
      <div className={styles.scaleChart} data-reveal>
        <div className={styles.chartKicker}>SHARED METRIC SCALE / 0—12 M</div>
        <svg
          viewBox="-0.35 0 12.9 5.5"
          role="img"
          aria-label={`${item.name}, representative length approximately ${item.length} metres; reference human height ${humanHeight} metres. Shared metre scale.`}
          data-scale-chart
        >
          <line
            x1="0"
            x2="12"
            y1={ground}
            y2={ground}
            className={styles.groundLine}
          />
          {subject === "triceratops" ? (
            <image
              href="/assets-optimized/scene-04/s04-triceratops-silhouette.webp"
              x="0"
              y={ground - (9 * 887) / 1774}
              width="9"
              height={(9 * 887) / 1774}
              preserveAspectRatio="xMinYMax meet"
              className={styles.riverAnimalImage}
              data-river-silhouette="triceratops"
            />
          ) : (
            <CrocodilianSilhouette />
          )}
          <image
            href="/assets-optimized/scene-04/s04-human-silhouette.webp"
            x="10.82"
            y={ground - humanHeight}
            width={(humanHeight * 123) / 708}
            height={humanHeight}
            preserveAspectRatio="xMinYMax meet"
            className={styles.riverHumanImage}
            data-river-human
          />
          <line
            x1="0"
            x2={item.length}
            y1="4.7"
            y2="4.7"
            className={styles.measureLine}
          />
          {[0, item.length].map((position) => (
            <line
              key={position}
              x1={position}
              x2={position}
              y1="4.59"
              y2="4.81"
              className={styles.measureLine}
            />
          ))}
          <line
            x1="0"
            x2="12"
            y1="5.03"
            y2="5.03"
            className={styles.rulerLine}
          />
          {[0, 2, 4, 6, 8, 10, 12].map((n) => (
            <g key={n}>
              <line
                x1={n}
                x2={n}
                y1="4.94"
                y2="5.12"
                className={styles.rulerLine}
              />
              <text
                x={n}
                y="5.42"
                textAnchor="middle"
                fill="#e8d9b5"
                fontSize="0.31"
                fontFamily="sans-serif"
              >
                {n}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p className={styles.scaleLegend} data-reveal>
        <span>
          ≈ {item.length} m · {item.name} length
        </span>
        <span>{humanHeight} m · reference human height</span>
      </p>
      <p className={styles.scaleExplanation} data-reveal>
        {item.note}
      </p>
      <a
        className={styles.sourceLink}
        href={item.source}
        target="_blank"
        rel="noreferrer"
        data-reveal
      >
        Source: {item.sourceLabel}
      </a>
    </div>
  );
}
