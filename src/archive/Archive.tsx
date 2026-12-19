import { useLayoutEffect, useMemo } from "react";
import i18n, { supportedLocales } from "../i18n";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { scenes } from "../config/scenes";
import { useDiscoveryProgress } from "../scenes/dawn/exploration/progress";
import { speciesRegistry, type SpeciesEntry } from "./species";
import { ArchiveDropdown } from "./ArchiveDropdown";
import styles from "./Archive.module.scss";

const unique = (values: string[]) => [...new Set(values)];
const groups = unique(speciesRegistry.map((entry) => entry.group));
const periods = unique(speciesRegistry.map((entry) => entry.period));
const habitats = unique(speciesRegistry.map((entry) => entry.habitat));
const chapterFor = (entry: SpeciesEntry) =>
  scenes.find((scene) => scene.id === entry.chapterIds[0])!;

export function filterSpecies(
  entries: readonly SpeciesEntry[],
  query: string,
  group: string,
  period: string,
  habitat: string,
) {
  const search = query.trim().replace(/\s+/g, " ").toLocaleLowerCase();
  return entries.filter(
    (entry) =>
      (!search ||
        `${entry.displayName} ${supportedLocales.map((language) => i18n.getFixedT(language)(entry.displayName, { defaultValue: entry.displayName })).join(" ")} ${entry.scientificName}`
          .toLocaleLowerCase()
          .includes(search)) &&
      (!group || entry.group === group) &&
      (!period || entry.period === period) &&
      (!habitat || entry.habitat === habitat),
  );
}

function Exhibit({
  entry,
  index,
  discovered,
  archiveQuery,
}: {
  entry: SpeciesEntry;
  index: number;
  discovered: readonly string[];
  archiveQuery: string;
}) {
  const chapter = chapterFor(entry);
  const saved = entry.discoveryIds.filter((id) =>
    discovered.includes(id),
  ).length;
  return (
    <article className={styles.exhibit} data-species={entry.id}>
      <div className={styles.art}>
        <div className={styles.artPlate}>
          <div className={styles.artAtmosphere} />
          <img
            src={entry.archiveImage ?? entry.primaryImage}
            alt={`Artistic reconstruction of ${entry.displayName}`}
            loading="lazy"
            decoding="async"
            width="1200"
            height="700"
            style={{ objectPosition: entry.imagePosition }}
          />
        </div>
        <div className={styles.artMetadata}>
          <span className={styles.artIndex}>
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(speciesRegistry.length).padStart(2, "0")}
          </span>
          <span className={styles.artPeriod}>{entry.period}</span>
        </div>
      </div>
      <div className={styles.exhibitBody}>
        <p className={styles.category}>
          {entry.group} <span>·</span> {entry.habitat}
        </p>
        <h3>{entry.displayName}</h3>
        <p className={styles.scientific}>
          {entry.taxonRank === "genus" || entry.taxonRank === "species" ? (
            <i>{entry.scientificName}</i>
          ) : (
            entry.scientificName
          )}
        </p>
        <p className={styles.description}>{entry.description}</p>
        <p
          className={styles.facts}
          aria-hidden={!entry.diet && !entry.length ? true : undefined}
        >
          {entry.diet && <span>{entry.diet}</span>}
          {entry.length && <span>Length {entry.length}</span>}
        </p>
        <div className={styles.exhibitFoot}>
          <p
            aria-label={`${saved} of ${entry.discoveryIds.length} related field notes saved`}
          >
            <strong>{saved.toString().padStart(2, "0")}</strong>
            <span>
              {" "}
              / {entry.discoveryIds.length.toString().padStart(2, "0")} field
              notes saved
            </span>
          </p>
          <div className={styles.exhibitActions}>
            <Link
              to={`/archive/${entry.slug}${archiveQuery ? `?archive=${encodeURIComponent(archiveQuery)}` : ""}`}
            >
              Explore exhibit <span aria-hidden="true">→</span>
            </Link>
            <a
              href={`${import.meta.env.BASE_URL}#${chapter.slug}`}
              aria-label={`Explore chapter ${String(chapter.id).padStart(2, "0")} · ${entry.displayName} · ${chapter.title}`}
            >
              Explore chapter <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ArchivePage() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  useLayoutEffect(() => {
    if (location.hash !== "#collection") return;
    const frame = requestAnimationFrame(() => {
      const collection = document.getElementById("collection");
      if (collection)
        window.scrollTo({ top: collection.offsetTop, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.hash]);
  const query = searchParams.get("q") ?? "";
  const group = searchParams.get("group") ?? "";
  const period = searchParams.get("period") ?? "";
  const habitat = searchParams.get("habitat") ?? "";
  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };
  const { progress } = useDiscoveryProgress();
  const results = useMemo(
    () => filterSpecies(speciesRegistry, query, group, period, habitat),
    [query, group, period, habitat],
  );
  const studied = speciesRegistry.filter((entry) =>
    entry.discoveryIds.some((id) => progress.discoveredNoteIds.includes(id)),
  ).length;
  const clear = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };
  return (
    <div className={styles.archive}>
      <section className={styles.intro} aria-labelledby="archive-title">
        <div className={styles.introArt} aria-hidden="true">
          <img
            src="/assets-optimized/scene-06/s06-trex-master.webp"
            alt=""
            fetchPriority="high"
          />
        </div>
        <div className={styles.introContent}>
          <p className={styles.eyebrow}>
            PRIMAL / The collection{" "}
            <span>01—{String(speciesRegistry.length).padStart(2, "0")}</span>
          </p>
          <h1 id="archive-title">
            PREHISTORIC
            <br />
            <em>ARCHIVE</em>
          </h1>
          <p className={styles.introLead}>
            Explore the creatures that ruled Earth before humanity.
          </p>
          <p className={styles.introCopy}>
            {speciesRegistry.length} encounters from {scenes.length} chapters.
            Follow the evidence, return to the expedition, and continue your
            field notes.
          </p>
          <a className={styles.introJump} href="#collection">
            Enter the collection <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className={styles.introStats}>
          <span>
            <strong>
              {speciesRegistry.length.toString().padStart(2, "0")}
            </strong>{" "}
            exhibits
          </span>
          <span>
            <strong>{studied.toString().padStart(2, "0")}</strong> studied
          </span>
          <span>
            <strong>{scenes.length.toString().padStart(2, "0")}</strong>{" "}
            chapters
          </span>
        </div>
      </section>

      <section
        id="collection"
        className={styles.collection}
        aria-labelledby="collection-title"
      >
        <div className={styles.collectionHeading}>
          <div>
            <p className={styles.eyebrow}>
              The record / {speciesRegistry.length} exhibits
            </p>
            <h2 id="collection-title">
              A world of
              <br />
              <em>many lives.</em>
            </h2>
          </div>
          <p>
            Each exhibit belongs to a chapter of the expedition. Scientific
            names identify only what the evidence supports; some illustrated
            animals remain unnamed.
          </p>
        </div>
        <div
          className={styles.controls}
          role="search"
          aria-label="Search the prehistoric collection"
        >
          <label className={styles.search}>
            Search the collection
            <input
              type="search"
              value={query}
              onChange={(event) => updateFilter("q", event.target.value)}
              placeholder="Name or scientific name"
            />
          </label>
          <ArchiveDropdown
            label="Group"
            allLabel="All groups"
            value={group}
            options={groups}
            onChange={(value) => updateFilter("group", value)}
          />
          <ArchiveDropdown
            label="Period"
            allLabel="All periods"
            value={period}
            options={periods}
            onChange={(value) => updateFilter("period", value)}
          />
          <ArchiveDropdown
            label="Habitat"
            allLabel="All habitats"
            value={habitat}
            options={habitats}
            onChange={(value) => updateFilter("habitat", value)}
          />
        </div>
        <div className={styles.resultLine}>
          <p role="status" aria-live="polite">
            {results.length} {results.length === 1 ? "exhibit" : "exhibits"}{" "}
            found
          </p>
          <button
            type="button"
            onClick={clear}
            disabled={!query && !group && !period && !habitat}
          >
            Clear filters
          </button>
        </div>
        {results.length ? (
          <div className={styles.exhibits}>
            {results.map((entry, index) => (
              <Exhibit
                key={entry.id}
                entry={entry}
                index={index}
                discovered={progress.discoveredNoteIds}
                archiveQuery={searchParams.toString()}
              />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <span aria-hidden="true">∅</span>
            <h3>No specimens found.</h3>
            <p>Try another name or remove a filter.</p>
            <button type="button" onClick={clear}>
              Clear search and filters
            </button>
          </div>
        )}
      </section>
      <section className={styles.continue} aria-labelledby="continue-title">
        <p className={styles.eyebrow}>Beyond the archive / The expedition</p>
        <h2 id="continue-title">
          The story is still
          <br />
          <em>out there.</em>
        </h2>
        <a href={`${import.meta.env.BASE_URL}#dawn-of-titans`}>
          Return to the expedition <span aria-hidden="true">↗</span>
        </a>
      </section>
    </div>
  );
}
