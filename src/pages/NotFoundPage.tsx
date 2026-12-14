import { Link } from "react-router-dom";
import styles from "./Pages.module.scss";

export function NotFoundPage() {
  return (
    <section className={styles.inner}>
      <div className={styles.innerContent}>
        <p className={styles.eyebrow}>404 / Lost in time</p>
        <h1>This path has vanished</h1>
        <p>The page you requested does not exist.</p>
        <Link className={styles.link} to="/">
          Return to expedition
        </Link>
      </div>
    </section>
  );
}
