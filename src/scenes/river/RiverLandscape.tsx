import styles from "./RiverLandscape.module.scss";

const root = "/assets-optimized/scene-04/s04-";

const layers = [
  ["plate", "river-cloudless-plate"],
  ["clouds", "sky-clouds"],
  ["far", "mountain-far"],
  ["mid", "mountain-mid"],
  ["near", "mountain-near"],
  ["rightCover", "river-cloudless-plate"],
  ["centerCover", "river-cloudless-plate"],
  ["rocks", "foreground-river-rocks"],
] as const;

export function RiverLandscape({ label }: { label?: string }) {
  return (
    <div
      className={styles.landscape}
      data-river-landscape
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <div className={styles.frame}>
        {layers.map(([kind, name]) => (
          <img
            key={kind}
            className={styles[kind]}
            src={`${root}${name}.png`}
            alt=""
            draggable="false"
            loading="lazy"
          />
        ))}
      </div>
    </div>
  );
}
