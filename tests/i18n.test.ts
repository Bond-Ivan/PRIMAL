import { afterEach, expect, it } from "vitest";
import i18n, { changeLocale } from "../src/i18n";
import { filterSpecies } from "../src/archive/Archive";
import { speciesRegistry } from "../src/archive/species";

afterEach(async () => {
  await i18n.changeLanguage("en");
});

it("Archive search keeps a species when a localized query survives a language switch", async () => {
  await changeLocale("ru");
  const russian = filterSpecies(speciesRegistry, "Завропод", "", "", "");
  expect(russian.map((entry) => entry.id)).toEqual(["sauropod"]);

  await changeLocale("zh-Hans");
  const retained = filterSpecies(speciesRegistry, "Завропод", "", "", "");
  expect(retained.map((entry) => entry.id)).toEqual(["sauropod"]);
  expect(
    filterSpecies(speciesRegistry, "蜥脚类恐龙", "", "", "").map(
      (entry) => entry.id,
    ),
  ).toEqual(["sauropod"]);
  expect(
    filterSpecies(speciesRegistry, "Sauropoda", "", "", "").map(
      (entry) => entry.id,
    ),
  ).toEqual(["sauropod"]);
});
