import { Modal } from "../../components/Primitives";
import styles from "./FieldNote.module.scss";

export function FieldNote({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Field Note" variant="field">
      <div className={styles.layout}>
        <div className={styles.image}>
          <picture>
            <source
              srcSet="/assets-optimized/scene-01/sauropod-hero.webp"
              type="image/webp"
            />
            <img
              src="/source-library/assets/creatures/sauropod-hero.png"
              alt="Artist reconstruction of a long-necked sauropod"
            />
          </picture>
        </div>
        <div className={styles.copy}>
          <p className={styles.kicker}>SPECIMEN / 001</p>
          <h3>Sauropoda</h3>
          <p className={styles.lead}>
            Long-necked herbivorous dinosaurs that included some of the largest
            land animals known.
          </p>
          <dl>
            <div>
              <dt>Scene era</dt>
              <dd>Jurassic</dd>
            </div>
            <div>
              <dt>Diet</dt>
              <dd>Plants</dd>
            </div>
            <div>
              <dt>Group</dt>
              <dd>Dinosaurs / Sauropoda</dd>
            </div>
          </dl>
          <p className={styles.fact}>
            Sauropods walked on four legs. Their fossil record spans multiple
            Jurassic and Cretaceous environments; this image represents the
            group, not an identified species.
          </p>
          <a
            href="https://www.britannica.com/animal/sauropod"
            target="_blank"
            rel="noreferrer"
          >
            Read the zoological overview
          </a>
        </div>
      </div>
    </Modal>
  );
}
