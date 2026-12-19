import { existsSync } from "node:fs";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { scenes } from "../src/config/scenes";
import {
  fieldNotes,
  forestNotes,
  skyNotes,
  riverNotes,
  oceanNotes,
  kingNotes,
} from "../src/scenes/dawn/exploration/content";
import { ArchivePage, filterSpecies } from "../src/archive/Archive";
import { exhibitArt } from "../src/archive/exhibits";
import { speciesRegistry } from "../src/archive/species";

afterEach(cleanup);

it("keeps stable unique records with real chapter, discovery, image and source references", () => {
  const ids = speciesRegistry.map((entry) => entry.id);
  const slugs = speciesRegistry.map((entry) => entry.slug);
  const noteIds = new Set(
    [
      ...fieldNotes,
      ...forestNotes,
      ...skyNotes,
      ...riverNotes,
      ...oceanNotes,
      ...kingNotes,
    ].map((note) => note.id),
  );
  expect(speciesRegistry).toHaveLength(9);
  expect(new Set(ids).size).toBe(ids.length);
  expect(new Set(slugs).size).toBe(slugs.length);
  for (const entry of speciesRegistry) {
    expect(entry.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    expect(entry.chapterIds.length).toBeGreaterThan(0);
    expect(entry.discoveryIds.length).toBeGreaterThan(0);
    for (const id of entry.chapterIds)
      expect(scenes.some((scene) => scene.id === id)).toBe(true);
    for (const id of entry.discoveryIds) expect(noteIds.has(id)).toBe(true);
    expect(existsSync(`public${entry.primaryImage}`)).toBe(true);
    expect(entry.scientificSources.length).toBeGreaterThan(0);
  }
});

it("keeps every exhibit artwork, anatomy marker and source tied to its record", () => {
  const allNoteIds = new Set(
    [
      ...fieldNotes,
      ...forestNotes,
      ...skyNotes,
      ...riverNotes,
      ...oceanNotes,
      ...kingNotes,
    ].map((note) => note.id),
  );
  expect(Object.keys(exhibitArt).sort()).toEqual(
    speciesRegistry.map((entry) => entry.id).sort(),
  );
  for (const entry of speciesRegistry) {
    const art = exhibitArt[entry.id];
    for (const path of [
      entry.primaryImage,
      ...entry.supportingImages,
      art.environmentImage,
    ])
      expect(existsSync(`public${path}`), path).toBe(true);
    for (const id of art.anatomyNoteIds) {
      expect(allNoteIds.has(id), id).toBe(true);
      expect(entry.discoveryIds).toContain(id);
    }
    if (art.habitatNoteId) expect(allNoteIds.has(art.habitatNoteId)).toBe(true);
    for (const source of entry.scientificSources) {
      expect(source.label.trim()).not.toBe("");
      expect(new URL(source.url).protocol).toBe("https:");
    }
  }
});

it("searches normalized names and combines scientific filters", () => {
  expect(
    filterSpecies(speciesRegistry, "  TYRANNOSAURUS   REX ", "", "", "").map(
      (entry) => entry.id,
    ),
  ).toEqual(["tyrannosaurus-rex"]);
  expect(
    filterSpecies(
      speciesRegistry,
      "",
      "Theropod dinosaur",
      "Late Jurassic",
      "Land",
    ).map((entry) => entry.id),
  ).toEqual(["ornitholestes"]);
  expect(
    filterSpecies(speciesRegistry, "mosasaur", "Turtle", "", ""),
  ).toHaveLength(0);
});

it("renders the collection, updates counts and clears an empty result", () => {
  const { container } = render(
    <MemoryRouter>
      <ArchivePage />
    </MemoryRouter>,
  );
  expect(container.querySelectorAll("[data-species]")).toHaveLength(9);
  const search = screen.getByRole("searchbox", {
    name: "Search the collection",
  });
  fireEvent.change(search, { target: { value: "unknown creature" } });
  expect(screen.getByRole("status")).toHaveTextContent("0 exhibits found");
  expect(screen.getByText("No specimens found.")).toBeInTheDocument();
  fireEvent.click(
    screen.getByRole("button", { name: "Clear search and filters" }),
  );
  expect(container.querySelectorAll("[data-species]")).toHaveLength(9);
  expect(screen.getByRole("status")).toHaveTextContent("9 exhibits found");
  const rex = container.querySelector('[data-species="tyrannosaurus-rex"]')!;
  expect(
    within(rex as HTMLElement).getByRole("link", { name: /Explore exhibit/ }),
  ).toHaveAttribute("href", "/archive/tyrannosaurus-rex");
  expect(
    within(rex as HTMLElement).getByRole("link", {
      name: /Explore chapter 06 · Tyrannosaurus rex/,
    }),
  ).toHaveAttribute("href", "/#the-king-of-the-cretaceous");
});
