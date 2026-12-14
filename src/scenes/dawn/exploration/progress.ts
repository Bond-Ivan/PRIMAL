import { useSyncExternalStore } from "react";
import { educationalChapterIds, noteIds, type NoteId } from "./content";

export const progressKey = "primal.discovery.v1";

export type DiscoveryProgress = {
  version: 1;
  discoveredNoteIds: NoteId[];
  exploredChapterIds: number[];
};

export const emptyProgress = (): DiscoveryProgress => ({
  version: 1,
  discoveredNoteIds: [],
  exploredChapterIds: [],
});

export function parseProgress(value: unknown): DiscoveryProgress {
  if (!value || typeof value !== "object" || !("version" in value))
    return emptyProgress();
  const saved = value as Partial<DiscoveryProgress>;
  if (saved.version !== 1) return emptyProgress();
  const discoveredNoteIds = Array.isArray(saved.discoveredNoteIds)
    ? [...new Set(saved.discoveredNoteIds.filter((id) => noteIds.includes(id)))]
    : [];
  const exploredChapterIds = Array.isArray(saved.exploredChapterIds)
    ? [
        ...new Set(
          saved.exploredChapterIds.filter(
            (id) => Number.isInteger(id) && educationalChapterIds.includes(id),
          ),
        ),
      ]
    : [];
  return { version: 1, discoveredNoteIds, exploredChapterIds };
}

function readProgress(): DiscoveryProgress {
  try {
    return parseProgress(
      JSON.parse(localStorage.getItem(progressKey) || "null"),
    );
  } catch {
    return emptyProgress();
  }
}

let snapshot: DiscoveryProgress | null = null;
const subscribers = new Set<() => void>();
const getSnapshot = () => (snapshot ??= readProgress());
const subscribe = (listener: () => void) => {
  subscribers.add(listener);
  return () => subscribers.delete(listener);
};
function save(next: DiscoveryProgress) {
  snapshot = next;
  try {
    localStorage.setItem(progressKey, JSON.stringify(next));
  } catch {
    // The expedition remains usable when storage is unavailable.
  }
  subscribers.forEach((listener) => listener());
}
export const discover = (id: NoteId) => {
  const current = getSnapshot();
  if (!current.discoveredNoteIds.includes(id))
    save({ ...current, discoveredNoteIds: [...current.discoveredNoteIds, id] });
};
export const exploreChapter = (id: number) => {
  if (!educationalChapterIds.includes(id)) return;
  const current = getSnapshot();
  if (!current.exploredChapterIds.includes(id))
    save({
      ...current,
      exploredChapterIds: [...current.exploredChapterIds, id],
    });
};
export function useDiscoveryProgress() {
  const progress = useSyncExternalStore(subscribe, getSnapshot, emptyProgress);
  return { progress, discover, exploreChapter };
}
