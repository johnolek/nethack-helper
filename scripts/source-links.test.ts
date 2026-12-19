import { describe, expect, it } from "vitest";
import sourceLinks from "../src/data/generated/source-links.json" with { type: "json" };
import { isCodeReference, referenceAnchor } from "../src/lib/source-reference.ts";
import { pageReferences } from "./source-files.ts";

describe("source-links.json", () => {
  it("points the two forms of a were-creature at their own lines of include/monsters.h", () => {
    const animalLine = sourceLinks.monsters.WEREWOLF.line;
    const humanLine = sourceLinks.monsters.HUMAN_WEREWOLF.line;
    expect(animalLine).toBeGreaterThan(0);
    expect(humanLine).toBeGreaterThan(0);
    expect(humanLine).not.toBe(animalLine);
  });

  it("has the line of an object whose name is on several lines of include/objects.h", () => {
    const amulet = sourceLinks.objects["amulet/Amulet of Yendor"];
    expect(amulet.line).toBeGreaterThan(0);
  });

  it("names the wiki page of a book that is not a spellbook without \"Spellbook of\"", () => {
    const novel = sourceLinks.objects["spellbook/novel"];
    expect(novel.wiki).toBe("Novel");
  });

  // A difference means scripts/build-sources.ts has not been run since a Sources line changed
  it("has a line for each code reference the site cites with a function or a piece of text", () => {
    const cited = [...pageReferences().values()].flat();
    const anchored = cited.filter((reference) => isCodeReference(reference) && referenceAnchor(reference) !== "");
    const expected = [...new Set(anchored)].sort();
    const linked = Object.keys(sourceLinks.code).sort();
    expect(linked).toEqual(expected);
  });
});
