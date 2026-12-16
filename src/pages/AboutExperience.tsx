import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { speciesRegistry } from "../archive/species";
import { scenes } from "../config/scenes";
import { RiverLandscape } from "../scenes/river/RiverLandscape";
import {
  fieldNotes,
  forestNotes,
  skyNotes,
  riverNotes,
  oceanNotes,
  kingNotes,
} from "../scenes/dawn/exploration/content";
import styles from "./AboutExperience.module.scss";

const chapters = [
  {
    image: "/assets-optimized/scene-01/s01-dawn-titans-base.webp",
    detail: "A valley of giants",
  },
  {
    image: "/assets-optimized/scene-02/s02-forest-entrance-base-960.webp",
    detail: "Life beneath the canopy",
  },
  {
    image: "/assets-optimized/scene-03/s03-sky-base.webp",
    detail: "The open Cretaceous sky",
  },
  {
    image: "/assets-optimized/scene-04/s04-river-cloudless-plate.png",
    detail: "At the water's edge",
  },
  {
    image: "/assets-optimized/scene-05/s05-ocean-base.webp",
    detail: "An ancient sea",
  },
  {
    image: "/assets-optimized/scene-06/s06-volcanic-base.webp",
    detail: "A volcanic encounter",
  },
];

const notes = [
  ...fieldNotes,
  ...forestNotes,
  ...skyNotes,
  ...riverNotes,
  ...oceanNotes,
  ...kingNotes,
];
const sources = [
  ...new Map(
    notes.flatMap((note) => note.sources).map((source) => [source.url, source]),
  ).values(),
];

const demonstrationLayers = [
  {
    name: "Base environment",
    image: "s06-volcanic-base.webp",
    className: styles.demoBase,
  },
  {
    name: "Atmospheric effects",
    image: "s06-volcanic-smoke-rig.webp",
    className: styles.demoSmoke,
  },
  {
    name: "Distant elements",
    image: "s06-volcano-master.webp",
    className: styles.demoVolcano,
  },
  {
    name: "Distant elements",
    image: "s06-rocks-distant.webp",
    className: styles.demoRocks,
  },
  {
    name: "Subject",
    image: "s06-trex-master.webp",
    className: styles.demoSubject,
  },
  {
    name: "Foreground elements",
    image: "s06-foreground-ferns.webp",
    className: styles.demoFerns,
  },
  {
    name: "Foreground elements",
    image: "s06-foreground-boulders.webp",
    className: styles.demoBoulders,
  },
] as const;

function SceneAnatomy() {
  const [layered, setLayered] = useState(false);
  return (
    <div className={styles.demo} data-layered={layered}>
      <div className={styles.demoHeading}>
        <div>
          <p className={styles.kicker}>A small study in depth / Chapter 06</p>
          <h3>Anatomy of a scene.</h3>
        </div>
        <div
          className={styles.demoControls}
          role="group"
          aria-label="Scene view"
        >
          <button
            type="button"
            aria-pressed={!layered}
            onClick={() => setLayered(false)}
          >
            Composite view
          </button>
          <button
            type="button"
            aria-pressed={layered}
            onClick={() => setLayered(true)}
          >
            Layered view
          </button>
        </div>
      </div>
      <div
        className={styles.demoStage}
        role="img"
        aria-label={
          layered
            ? "Separated image planes from the volcanic Tyrannosaurus scene"
            : "Combined volcanic Tyrannosaurus scene"
        }
      >
        {demonstrationLayers.map((layer, index) => (
          <img
            key={layer.image}
            src={`/assets-optimized/scene-06/${layer.image}`}
            alt=""
            aria-hidden="true"
            className={`${styles.demoLayer} ${layer.className}`}
            loading="lazy"
            style={{ zIndex: index + 1 }}
          />
        ))}
      </div>
      {layered && (
        <div className={styles.demoPlaneNames} aria-label="Scene planes">
          {[...new Set(demonstrationLayers.map((layer) => layer.name))].map(
            (name) => (
              <span key={name}>{name}</span>
            ),
          )}
        </div>
      )}
      <div className={styles.demoLegend} aria-live="polite">
        {layered
          ? "The image separates into atmosphere, distant terrain, subject and foreground."
          : "Seven prepared image planes form one environment."}
      </div>
    </div>
  );
}

export function AboutExperience() {
  const heroRef = useRef<HTMLElement>(null);
  const { hash } = useLocation();
  useEffect(() => {
    if (hash !== "#scientific-sources") return;
    const frame = requestAnimationFrame(() =>
      document.getElementById("scientific-sources")?.scrollIntoView(),
    );
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  const moveHero = (event: React.PointerEvent<HTMLElement>) => {
    if (
      event.pointerType === "touch" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const rect = event.currentTarget.getBoundingClientRect();
    heroRef.current?.style.setProperty(
      "--pointer-x",
      String((event.clientX - rect.left) / rect.width - 0.5),
    );
    heroRef.current?.style.setProperty(
      "--pointer-y",
      String((event.clientY - rect.top) / rect.height - 0.5),
    );
  };
  const resetHero = () => {
    heroRef.current?.style.setProperty("--pointer-x", "0");
    heroRef.current?.style.setProperty("--pointer-y", "0");
  };

  return (
    <article className={styles.about}>
      <section
        className={styles.hero}
        ref={heroRef}
        onPointerMove={moveHero}
        onPointerLeave={resetHero}
        aria-labelledby="about-title"
      >
        <img
          className={styles.heroBase}
          src="/assets-optimized/scene-06/s06-volcanic-base.webp"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
        />
        <img
          className={styles.heroVolcano}
          src="/assets-optimized/scene-06/s06-volcano-master.webp"
          alt=""
          aria-hidden="true"
        />
        <img
          className={styles.heroSubject}
          src="/assets-optimized/scene-06/s06-trex-master.webp"
          alt=""
          aria-hidden="true"
        />
        <img
          className={styles.heroFerns}
          src="/assets-optimized/scene-06/s06-foreground-ferns.webp"
          alt=""
          aria-hidden="true"
        />
        <div className={styles.heroShade} />
        <div className={styles.heroCopy}>
          <p className={styles.kicker}>PRIMAL / BEFORE HUMANITY</p>
          <h1 id="about-title">
            The world
            <br />
            <em>before us.</em>
          </h1>
          <p>
            Millions of years before humanity, Earth belonged to extraordinary
            creatures.
          </p>
        </div>
        <span className={styles.heroFoot}>
          An independent digital natural history project <b>↓</b>
        </span>
      </section>

      <section className={styles.manifesto} aria-labelledby="manifesto-title">
        <p className={styles.kicker}>01 / The manifesto</p>
        <div className={styles.manifestoBody}>
          <h2 id="manifesto-title">
            The past is
            <br />
            <em>not silent.</em>
          </h2>
          <div>
            <p className={styles.lead}>
              Deep time can feel impossibly distant. PRIMAL brings it within
              reach.
            </p>
            <p>
              Six cinematic environments invite you to move through vanished
              worlds, observe their inhabitants and uncover the evidence behind
              each reconstruction. Exploration begins with wonder and continues
              with questions.
            </p>
          </div>
        </div>
        <div className={styles.statistics} aria-label="Project scale">
          <span>
            <strong>{scenes.length.toString().padStart(2, "0")}</strong>{" "}
            expedition chapters
          </span>
          <span>
            <strong>
              {speciesRegistry.length.toString().padStart(2, "0")}
            </strong>{" "}
            archive exhibits
          </span>
          <span>
            <strong>{notes.length.toString().padStart(2, "0")}</strong> field
            notes
          </span>
        </div>
      </section>

      <section className={styles.worlds} aria-labelledby="worlds-title">
        <div className={styles.sectionHeading}>
          <p className={styles.kicker}>02 / The expedition</p>
          <h2 id="worlds-title">
            Six worlds.
            <br />
            <em>One expedition.</em>
          </h2>
          <p>
            Each chapter opens a distinct setting. Their sequence is a journey
            through prehistoric life, not a geological timeline.
          </p>
        </div>
        <div className={styles.worldGrid}>
          {scenes.map((scene, index) => (
            <a
              className={styles.world}
              href={`${import.meta.env.BASE_URL}#${scene.slug}`}
              key={scene.id}
              aria-label={`Explore chapter ${scene.id}: ${scene.title}`}
            >
              {scene.id === 4 ? (
                <RiverLandscape />
              ) : (
                <img src={chapters[index].image} alt="" loading="lazy" />
              )}
              <span className={styles.worldGradient} />
              <span className={styles.worldNumber}>
                {String(scene.id).padStart(2, "0")}
              </span>
              <span className={styles.worldText}>
                <small>{chapters[index].detail}</small>
                <strong>{scene.title}</strong>
              </span>
              <span className={styles.worldArrow} aria-hidden="true">
                ↗
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className={styles.education} aria-labelledby="education-title">
        <div className={styles.educationImage}>
          <img
            src="/assets-optimized/scene-06/notes/skull.webp"
            alt="Illustrated Tyrannosaurus skull study from an existing Field Note"
            loading="lazy"
          />
        </div>
        <div className={styles.educationCopy}>
          <p className={styles.kicker}>03 / Beyond the spectacle</p>
          <h2 id="education-title">
            Look closer.
            <br />
            <em>Learn more.</em>
          </h2>
          <p>
            Cinematic encounters lead to anatomy hotspots, sourced Field Notes
            and scale comparisons. The Expedition Journal remembers discoveries;
            the Archive gathers the animals into individual museum exhibits.
          </p>
          <ul>
            <li>Interactive anatomy and Field Notes</li>
            <li>Compare Scale and saved discoveries</li>
            <li>Individual species exhibits</li>
          </ul>
          <Link to="/archive" className={styles.textLink}>
            Explore the archive <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className={styles.science} aria-labelledby="science-title">
        <p className={styles.kicker}>04 / Art meets science</p>
        <h2 id="science-title">
          Evidence gives
          <br />
          <em>imagination direction.</em>
        </h2>
        <div className={styles.scienceColumns}>
          <p className={styles.lead}>
            The creatures in PRIMAL are artistic reconstructions informed by
            published research and natural history references.
          </p>
          <div>
            <p>
              Fossils can reveal anatomy, scale and relationships. They rarely
              preserve exact colours, all soft tissues, behaviour or the light
              of a particular moment. PRIMAL labels representative measurements
              and separates established evidence from visual interpretation. The
              images are reconstructions, not photographs of prehistoric life.
            </p>
            <p>
              PRIMAL is an independent educational and artistic project. Its
              references are citations for the content, not institutional
              endorsements.
            </p>
          </div>
        </div>
        <div className={styles.references} id="scientific-sources">
          <h3>Selected scientific references</h3>
          <p>
            References are carried from the existing Field Notes; complete
            citations appear in the exhibits.
          </p>
          <ul>
            {sources.slice(0, 5).map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.label} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className={styles.engineering}
        aria-labelledby="engineering-title"
      >
        <div className={styles.sectionHeading}>
          <p className={styles.kicker}>05 / Engineering the experience</p>
          <h2 id="engineering-title">
            Built in layers.
            <br />
            <em>Experienced as a world.</em>
          </h2>
          <p>
            Spatial image planes, scroll-directed cameras and local animation
            work together so the visitor can move through a scene rather than
            watch a fixed frame.
          </p>
        </div>
        <SceneAnatomy />
        <div className={styles.systems}>
          <div>
            <span>01 / Space</span>
            <h3>Multilayer parallax</h3>
            <p>
              Independent foreground, subject, atmosphere and landscape planes
              respond at different depths to a shared camera.
            </p>
          </div>
          <div>
            <span>02 / Life</span>
            <h3>Local animation</h3>
            <p>
              Prepared raster masks and deformable meshes suggest smoke, water
              and creature movement without a full 3D animal model.
            </p>
          </div>
          <div>
            <span>03 / Story</span>
            <h3>Scroll as camera</h3>
            <p>
              Camera movement, occlusion and atmospheric interludes turn the six
              chapters into a continuous cinematic journey.
            </p>
          </div>
          <div>
            <span>04 / Discovery</span>
            <h3>Interactive museum</h3>
            <p>
              Registered hotspots connect scenes to sourced notes, scale guides
              and progress saved in the browser.
            </p>
          </div>
        </div>
        <p className={styles.stack}>
          Made with React, TypeScript, SCSS Modules, GSAP, ScrollTrigger, Lenis
          and Canvas/WebGL where individual scenes call for them. Vite builds
          the application; Vitest and Playwright support verification.
        </p>
      </section>

      <section className={styles.behind} aria-labelledby="behind-title">
        <p className={styles.kicker}>06 / Behind PRIMAL</p>
        <h2 id="behind-title">
          Built with
          <br />
          <em>curiosity.</em>
        </h2>
        <div>
          <p className={styles.lead}>
            An independent project at the meeting point of natural history,
            visual storytelling and creative frontend engineering.
          </p>
          <p>
            Its visual worlds combine AI-assisted artistic reconstruction, image
            selection and preparation, spatial registration, custom animation
            and interactive code. Scientific references guide the educational
            content; the appearance of each scene remains an interpretation. No
            institutional partnership or scientific review is implied.
          </p>
        </div>
      </section>

      <section className={styles.final} aria-labelledby="final-title">
        <img
          src="/assets-optimized/scene-01/s01-dawn-titans-base.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
        <div>
          <p className={styles.kicker}>The expedition continues</p>
          <h2 id="final-title">
            The past is
            <br />
            <em>still waiting.</em>
          </h2>
          <p>Return to the expedition or meet the creatures of the archive.</p>
          <div className={styles.finalLinks}>
            <Link to="/">
              Begin the expedition <span aria-hidden="true">↗</span>
            </Link>
            <Link to="/archive">
              Explore the archive <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
