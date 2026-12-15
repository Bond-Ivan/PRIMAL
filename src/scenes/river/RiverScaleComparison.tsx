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

// Side-profile study of the full animal shown in the archive. One thousand
// horizontal units represent the illustrative 10 m comparison length.
function CrocodilianSilhouette() {
  return (
    <g
      className={styles.riverCrocodilian}
      transform={`translate(0 ${ground - 2.45}) scale(0.01)`}
      data-river-silhouette="crocodilian"
    >
      <path
        className={styles.crocBody}
        d="M3 73 Q16 47 50 43 Q74 39 92 55 L156 65 Q176 54 190 58 Q215 62 232 69 Q277 71 330 64 Q375 51 441 61 Q512 52 579 72 Q634 83 700 103 Q771 115 831 128 Q924 150 1000 168 Q944 173 850 161 Q771 152 695 151 L638 149 Q629 173 615 209 Q603 237 566 238 L531 235 Q518 228 528 215 L549 200 L552 155 Q494 165 447 162 Q440 184 429 216 Q420 242 388 243 L354 240 Q342 233 352 221 L377 199 L376 156 Q345 153 312 143 Q299 166 271 183 Q231 202 174 211 Q120 216 55 206 Q28 201 29 188 Q35 176 77 179 Q144 177 202 155 Q230 141 236 126 Q220 110 192 110 Q158 105 111 99 L46 100 Q17 99 3 91 Z"
      />
      <path
        className={styles.crocJaw}
        d="M26 179 Q95 170 155 150 Q192 137 231 127 Q232 145 211 161 Q169 188 93 204 Q46 211 24 198 Q14 190 26 179 Z"
      />
      <path
        className={styles.crocDetail}
        d="M170 68 Q189 79 207 72 M229 82 Q275 93 324 85 M357 84 Q460 76 571 96 M618 105 Q755 139 918 159"
      />
      <path
        className={styles.crocDetail}
        d="M397 160 Q414 175 416 196 M570 156 Q596 166 609 184 M35 102 L46 113 L54 101 L67 116 L76 103 L91 120 L100 105 L114 124 L123 108 L138 127 L148 110 L163 129"
      />
      <circle className={styles.crocEye} cx="181" cy="76" r="5" />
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
