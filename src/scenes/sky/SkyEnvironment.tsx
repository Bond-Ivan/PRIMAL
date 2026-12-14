import type { CSSProperties } from "react";
import { skyLayers, type SkyLayerConfig } from "./skyConfig";
import { PterosaurRig } from "./PterosaurRig";
import styles from "./SkyEnvironment.module.scss";

function SkyLayer({ layer }: { layer: SkyLayerConfig }) {
  const cloud = layer.id.endsWith("Clouds");
  const style = {
    zIndex: layer.zIndex,
    "--depth": layer.depth,
    "--max-travel-x": `${layer.maxTravelX}px`,
    "--max-travel-y": `${layer.maxTravelY}px`,
  } as CSSProperties;

  return (
    <div
      className={`${styles.layer} ${styles[layer.id]}`}
      data-sky-layer={layer.id}
      style={style}
      aria-hidden="true"
    >
      <div className={styles.camera} data-sky-camera>
        <div className={styles.pointer} data-sky-pointer>
          <div className={styles.idle} data-sky-idle>
            <div className={styles.local}>
              {layer.id === "cliffs" ? (
                <div className={styles.cliffPlate} data-sky-cliff-plate>
                  <img
                    src={layer.src}
                    alt=""
                    draggable="false"
                    decoding="async"
                  />
                  <canvas className={styles.water} data-sky-water />
                  <canvas className={styles.pterosaurShadow} data-sky-shadow />
                </div>
              ) : (
                <>
                  <img
                    src={layer.src}
                    alt=""
                    draggable="false"
                    decoding="async"
                    data-sky-cloud={cloud ? layer.id : undefined}
                    data-cloud-copy={cloud ? "primary" : undefined}
                  />
                  {cloud && (
                    <img
                      src={layer.src}
                      alt=""
                      draggable="false"
                      decoding="async"
                      className={styles.cloudEcho}
                      data-sky-cloud={layer.id}
                      data-cloud-copy="echo"
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SkyEnvironment({ ready }: { ready: boolean }) {
  return (
    <div className={styles.environment} data-sky-environment aria-hidden="true">
      {ready && (
        <>
          {skyLayers.map((layer) => (
            <SkyLayer key={layer.id} layer={layer} />
          ))}
          <canvas className={styles.farFlyers} data-sky-far-flyers />
          <PterosaurRig />
          <div className={styles.wingDetail} data-sky-wing-detail>
            <img
              src="/assets-optimized/scene-03/s03-pterosaur-wing-close.png"
              alt=""
              draggable="false"
            />
          </div>
          <div className={styles.hazeFar} data-sky-haze="far" />
          <div className={styles.hazeNear} data-sky-haze="near" />
          <div className={styles.sunlight} data-sky-sunlight />
          <div className={styles.rockLight} data-sky-rock-light />
          <svg
            className={styles.lightning}
            viewBox="0 0 160 260"
            data-sky-lightning
          >
            <path data-sky-bolt-main />
            <path data-sky-bolt-branch />
          </svg>
          <div className={styles.lightningGlow} data-sky-lightning-glow />
          <canvas
            className={`${styles.rain} ${styles.rainFar}`}
            data-sky-rain="far"
          />
          <canvas
            className={`${styles.rain} ${styles.rainMid}`}
            data-sky-rain="mid"
          />
          <canvas
            className={`${styles.rain} ${styles.rainNear}`}
            data-sky-rain="near"
          />
        </>
      )}
    </div>
  );
}
