import { useParams } from "react-router-dom";
import { SpeciesDetails } from "../archive/SpeciesDetails";
import { speciesBySlug } from "../archive/species";
import { NotFoundPage } from "./NotFoundPage";

export function SpeciesPage() {
  const { slug } = useParams();
  const entry = slug ? speciesBySlug.get(slug) : undefined;
  return entry ? (
    <SpeciesDetails key={entry.id} entry={entry} />
  ) : (
    <NotFoundPage />
  );
}
