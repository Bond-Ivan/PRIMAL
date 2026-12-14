import { rigAsset } from "./pterosaurRigConfig";
import { SkyAnchorPoints } from "./SkyHotspots";
import styles from "./SkyEnvironment.module.scss";

function PterosaurBody() {
  return (
    <img
      className={styles.pterosaurBody}
      src={rigAsset("pterosaur-body")}
      alt=""
      draggable="false"
      data-ptero-body
    />
  );
}

export function PterosaurRig() {
  return (
    <div className={styles.pterosaurWorld} data-ptero-world>
      <div className={styles.pterosaurCamera} data-ptero-camera>
        <div className={styles.pterosaurPointer} data-ptero-pointer>
          <div className={styles.pterosaurIdle} data-ptero-idle>
            <div
              className={styles.pterosaurPlacement}
              data-ptero-rig
              data-rig-ready="false"
            >
              <div className={styles.pterosaurDepth} data-ptero-depth>
                <div className={styles.pterosaurScroll} data-ptero-scroll>
                  <div className={styles.pterosaurMotion} data-ptero-motion>
                    <canvas className={styles.pterosaurMesh} data-ptero-mesh />
                    <img
                      className={`${styles.pterosaurFallback} ${styles.pterosaurLeft}`}
                      src={rigAsset("wing-left-glide")}
                      alt=""
                      draggable="false"
                    />
                    <img
                      className={`${styles.pterosaurFallback} ${styles.pterosaurRight}`}
                      src={rigAsset("wing-right-glide")}
                      alt=""
                      draggable="false"
                    />
                    <PterosaurBody />
                    <SkyAnchorPoints />
                    {import.meta.env.DEV && (
                      <img
                        className={styles.pterosaurMaster}
                        src={rigAsset("pterosaur-master")}
                        alt=""
                        draggable="false"
                      />
                    )}
                    <svg
                      className={styles.pterosaurDebug}
                      viewBox="0 0 2172 1764"
                      data-ptero-debug
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
