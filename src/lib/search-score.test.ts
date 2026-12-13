import { expect, test } from "vitest";
import { score, toolScore } from "./search-score";
import { TOOLS } from "./tools";

function toolsFound(query: string): string[] {
  const found = TOOLS.filter((tool) => toolScore(query, query.split(" "), tool) > 0);
  return found.map((tool) => tool.title);
}

test("an everyday word finds its tool", () => {
  expect(toolsFound("wish")).toEqual(["Wish builder"]);
  expect(toolsFound("mix")).toEqual(["Potion mixer"]);
  expect(toolsFound("alchemy")).toEqual(["Potion mixer"]);
  expect(toolsFound("spawn")).toEqual(["Monsters on a level"]);
  expect(toolsFound("appear")).toEqual(["Monsters on a level"]);
  expect(toolsFound("map")).toEqual(["Dungeon map"]);
  expect(toolsFound("price")).toEqual(["Price identification"]);
  expect(toolsFound("discoveries")).toEqual(["Discoveries ID"]);
  expect(toolsFound("backfire")).toEqual(["Spellbook backfire odds"]);
  expect(toolsFound("sokoban")).toEqual(["Sokoban trainer"]);
});

test("the start of a word finds its tool", () => {
  expect(toolsFound("appe")).toEqual(["Monsters on a level"]);
  expect(toolsFound("backf")).toEqual(["Spellbook backfire odds"]);
});

test("words from a tool's title and a keyword together find it", () => {
  expect(toolsFound("potion alchemy")).toEqual(["Potion mixer"]);
});

test("a word no tool uses finds none", () => {
  expect(toolsFound("cockatrice")).toEqual([]);
});

test("a keyword counts as much as a title", () => {
  const tool = { title: "Dungeon map", glyph: ">", color: "white", summary: "", path: "guide/dungeon", keywords: ["branches"] };
  expect(toolScore("branches", ["branches"], tool)).toBe(score("branches", ["branches"], "Branches", ""));
  expect(toolScore("branches", ["branches"], tool)).toBeGreaterThan(score("branches", ["branches"], "Altars", "the branches"));
});
