import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { scenes, supersededSceneSlugs } from "../config/scenes";
import { useScrollController } from "../animations/ScrollRuntime";
import { ChapterNavigation, SceneProgress } from "../scenes/ScenePrimitives";
import {
  Scene01DawnOfTitans,
  Scene02TheAncientForest,
  Scene03MastersOfTheSky,
  Scene04RiverOfArmor,
  Scene05IntoTheDepths,
  Scene06TheKingOfTheCretaceous,
} from "../scenes";
import {
  InterChapterTransition,
  interChapterTransitions,
} from "../scenes/InterChapterTransition";

export function ExpeditionPage() {
  const { hash } = useLocation();
  const navigationType = useNavigationType();
  const scrollTo = useScrollController();
  useEffect(() => {
    const clearSupersededHash = () => {
      const slug = window.location.hash.slice(1);
      if (!supersededSceneSlugs.some((oldSlug) => oldSlug === slug)) return;
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      );
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    clearSupersededHash();
    window.addEventListener("hashchange", clearSupersededHash);
    return () => window.removeEventListener("hashchange", clearSupersededHash);
  }, []);
  useEffect(() => {
    const slug = hash.slice(1);
    const chapter = scenes.find((scene) => scene.slug === slug);
    if (!chapter && (hash || navigationType !== "PUSH")) return;
    const frame = requestAnimationFrame(() => {
      const target = chapter ? document.getElementById(slug) : null;
      scrollTo(target?.offsetTop ?? 0, true);
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, navigationType, scrollTo]);
  return (
    <>
      <SceneProgress />
      <ChapterNavigation />
      <Scene01DawnOfTitans />
      <InterChapterTransition transition={interChapterTransitions[0]} />
      <Scene02TheAncientForest />
      <InterChapterTransition transition={interChapterTransitions[1]} />
      <Scene03MastersOfTheSky />
      <InterChapterTransition transition={interChapterTransitions[2]} />
      <Scene04RiverOfArmor />
      <InterChapterTransition transition={interChapterTransitions[3]} />
      <Scene05IntoTheDepths />
      <InterChapterTransition transition={interChapterTransitions[4]} />
      <Scene06TheKingOfTheCretaceous />
    </>
  );
}
