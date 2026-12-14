import { comparisonArtwork } from "../scenes/dawn/exploration/assets";
import { ScaleComparison } from "../scenes/dawn/exploration/ScaleComparison";
import { ForestScaleComparison } from "../scenes/forest/ForestScaleComparison";
import { SkyScaleComparison } from "../scenes/sky/SkyScaleComparison";
import { RiverScaleComparison } from "../scenes/river/RiverScaleComparison";
import { OceanScaleComparison } from "../scenes/ocean/OceanScaleComparison";
import { KingScaleComparison } from "../scenes/king/KingScaleComparison";
import type { SpeciesEntry } from "./species";
import styles from "./Species.module.scss";

export function SpeciesScale({ entry }: { entry: SpeciesEntry }) {
  if (entry.id === "sauropod") return <ScaleComparison />;
  if (entry.id === "dryosaurus") return <ForestScaleComparison />;
  if (entry.id === "pterosaur") return <SkyScaleComparison />;
  if (entry.id === "triceratops")
    return (
      <RiverScaleComparison
        initial="triceratops"
        onChoose={() => undefined}
        allowSwitch={false}
      />
    );
  if (entry.id === "ancient-crocodilian")
    return (
      <RiverScaleComparison
        initial="crocodilian"
        onChoose={() => undefined}
        allowSwitch={false}
      />
    );
  if (entry.id === "mosasaur") return <OceanScaleComparison />;
  if (entry.id === "tyrannosaurus-rex") return <KingScaleComparison />;

  if (entry.id === "ornitholestes")
    return (
      <div className={styles.measurement} data-species-scale="ornitholestes">
        <p className={styles.kicker}>Shared metric ruler / 0—4 m</p>
        <h3>Small beside us.</h3>
        <svg
          viewBox="0 0 4.3 2.8"
          role="img"
          aria-label="Approximate Ornitholestes length two metres compared on the same metre scale with a 1.75 metre reference human"
        >
          <line x1="0" x2="4" y1="2.35" y2="2.35" className={styles.ruler} />
          {[0, 1, 2, 3, 4].map((n) => (
            <g key={n}>
              <line
                x1={n}
                x2={n}
                y1="2.26"
                y2="2.45"
                className={styles.ruler}
              />
              <text x={n} y="2.72" textAnchor="middle">
                {n}
              </text>
            </g>
          ))}
          <line
            x1="0.15"
            x2="2.15"
            y1="1.3"
            y2="1.3"
            className={styles.measureLine}
          />
          <line
            x1="0.15"
            x2="0.15"
            y1="1.2"
            y2="1.4"
            className={styles.measureLine}
          />
          <line
            x1="2.15"
            x2="2.15"
            y1="1.2"
            y2="1.4"
            className={styles.measureLine}
          />
          <text x="1.15" y="1.05" textAnchor="middle">
            ≈ 2 m body length
          </text>
          <image
            href={comparisonArtwork.human.src}
            x="3.26"
            y={2.35 - 1.75}
            width={(1.75 * 123) / 708}
            height="1.75"
            preserveAspectRatio="xMinYMax meet"
          />
        </svg>
        <p>
          One unit on either axis represents one metre. The bar is a length
          guide, not a stretched silhouette of the pictured animal; the human is
          1.75 m tall.
        </p>
        <a
          href="https://www.nhm.ac.uk/discover/dino-directory/ornitholestes.html"
          target="_blank"
          rel="noreferrer"
        >
          Source: Natural History Museum · Ornitholestes ↗
        </a>
      </div>
    );

  return (
    <div className={styles.measurement} data-species-scale="unmeasured">
      <p className={styles.kicker}>Scale / evidence limit</p>
      <h3>A shell without a ruler.</h3>
      <p>
        The available project sources identify Glyptops from fossil shells but
        do not establish a reliable body length for this illustration. The
        animal is shown in the visual collection without a numerical scale
        claim.
      </p>
      <a href={entry.scientificSources[0].url} target="_blank" rel="noreferrer">
        Read the fossil record ↗
      </a>
    </div>
  );
}
