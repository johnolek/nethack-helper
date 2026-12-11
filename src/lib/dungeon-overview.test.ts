import { expect, test } from "vitest";
import { DUNGEON_ENTRANCES, DUNGEON_PLACES } from "../data/dungeon-places";
import { branchNamed, branchRange, branchTop, dungeonNamed, dungeonPicture, DUNGEONS, entryLevel, lanes, levelCounts, levelNamed, levelRange, spanOver } from "./dungeon-overview";

const doom = dungeonNamed("The Dungeons of Doom");
const gehennom = dungeonNamed("Gehennom");
const mines = dungeonNamed("The Gnomish Mines");

test("a dungeon has from base to base + range - 1 levels", () => {
  expect(levelCounts(doom)).toEqual({ first: 25, last: 29 });
  expect(levelCounts(gehennom)).toEqual({ first: 20, last: 24 });
  expect(levelCounts(mines)).toEqual({ first: 8, last: 9 });
  expect(levelCounts(dungeonNamed("Sokoban"))).toEqual({ first: 4, last: 4 });
});

test("a level counted from the top lands on range levels starting at base", () => {
  expect(levelRange(doom, levelNamed(doom, "oracle"))).toEqual({ first: 5, last: 9 });
  expect(levelRange(doom, levelNamed(doom, "bigrm"))).toEqual({ first: 10, last: 12 });
  expect(levelRange(doom, levelNamed(doom, "rogue"))).toEqual({ first: 15, last: 18 });
});

test("the Big Room is in 40% of games", () => {
  expect(levelNamed(doom, "bigrm").chance).toBe(40);
  expect(levelNamed(doom, "oracle").chance).toBe(100);
});

test("Medusa and the Castle are counted from the bottom of a dungeon of 25 to 29 levels", () => {
  expect(levelRange(doom, levelNamed(doom, "medusa"))).toEqual({ first: 21, last: 28 });
  expect(levelRange(doom, levelNamed(doom, "castle"))).toEqual({ first: 25, last: 29 });
});

test("the Mines entrance is on level 2, 3 or 4", () => {
  expect(branchRange(doom, branchNamed(doom, "The Gnomish Mines"))).toEqual({ first: 2, last: 4 });
});

test("Sokoban's entrance is the level after the Oracle", () => {
  const sokoban = branchNamed(doom, "Sokoban");
  expect(sokoban.chainedTo).toBe("oracle");
  expect(sokoban.base).toBe(1);
  expect(branchRange(doom, sokoban)).toEqual({ first: 6, last: 10 });
});

test("the Quest portal is 6 or 7 levels below the Oracle", () => {
  expect(branchRange(doom, branchNamed(doom, "The Quest"))).toEqual({ first: 11, last: 16 });
});

test("the Fort Ludios portal is below level 10 and above Medusa", () => {
  expect(branchRange(doom, branchNamed(doom, "Fort Ludios"))).toEqual({ first: 11, last: 27 });
});

test("Gehennom's levels", () => {
  expect(levelRange(gehennom, levelNamed(gehennom, "valley"))).toEqual({ first: 1, last: 1 });
  expect(levelRange(gehennom, levelNamed(gehennom, "asmodeus"))).toEqual({ first: 2, last: 7 });
  expect(levelRange(gehennom, levelNamed(gehennom, "juiblex"))).toEqual({ first: 4, last: 7 });
  expect(levelRange(gehennom, levelNamed(gehennom, "baalz"))).toEqual({ first: 6, last: 9 });
  expect(levelRange(gehennom, levelNamed(gehennom, "orcus"))).toEqual({ first: 10, last: 15 });
  expect(levelRange(gehennom, levelNamed(gehennom, "wizard1"))).toEqual({ first: 11, last: 16 });
  expect(levelRange(gehennom, levelNamed(gehennom, "wizard3"))).toEqual({ first: 13, last: 18 });
  expect(levelRange(gehennom, levelNamed(gehennom, "fakewiz1"))).toEqual({ first: 15, last: 22 });
  expect(levelRange(gehennom, levelNamed(gehennom, "sanctum"))).toEqual({ first: 20, last: 24 });
  expect(branchRange(gehennom, branchNamed(gehennom, "Vlad's Tower"))).toEqual({ first: 9, last: 13 });
});

test("Minetown and Mines' End", () => {
  expect(levelRange(mines, levelNamed(mines, "minetn"))).toEqual({ first: 3, last: 4 });
  expect(levelRange(mines, levelNamed(mines, "minend"))).toEqual({ first: 8, last: 9 });
});

test("a range of 1 leaves one level", () => {
  const quest = dungeonNamed("The Quest");
  expect(levelRange(quest, levelNamed(quest, "x-loca"))).toEqual({ first: 3, last: 3 });
  expect(levelRange(quest, levelNamed(quest, "x-goal"))).toEqual({ first: 5, last: 6 });
});

test("Sokoban and Vlad's Tower are entered on their bottom level", () => {
  expect(entryLevel(dungeonNamed("Sokoban"))).toBe(4);
  expect(entryLevel(dungeonNamed("Vlad's Tower"))).toBe(3);
  expect(entryLevel(mines)).toBe(1);
});

test("a branch's top level, with its entrance as high as it can be", () => {
  expect(branchTop(doom, branchNamed(doom, "The Gnomish Mines"))).toBe(3);
  expect(branchTop(doom, branchNamed(doom, "Sokoban"))).toBe(2);
  expect(branchTop(doom, branchNamed(doom, "The Quest"))).toBe(11);
  expect(branchTop(gehennom, branchNamed(gehennom, "Vlad's Tower"))).toBe(6);
});

test("spanOver covers every span", () => {
  const spans = [{ first: 11, last: 16 }, { first: 12, last: 17 }, { first: 13, last: 18 }];
  expect(spanOver(spans)).toEqual({ first: 11, last: 18 });
});

test("spans that share a level get different lanes", () => {
  const spans = [{ first: 5, last: 9 }, { first: 10, last: 12 }, { first: 21, last: 28 }, { first: 25, last: 29 }, { first: 28, last: 28 }];
  expect(lanes(spans)).toEqual([0, 0, 0, 1, 2]);
});

test("Sokoban's rows count up from its bottom level", () => {
  const picture = dungeonPicture(dungeonNamed("Sokoban"));
  expect(picture.rows.map((row) => row.number)).toEqual([4, 3, 2, 1]);
});

test("the ninth Mines level is only in some games", () => {
  const picture = dungeonPicture(mines);
  expect(picture.rows.map((row) => row.sometimes)).toEqual([false, false, false, false, false, false, false, false, true]);
});

test("the picture's labels name levels and branches the game has", () => {
  for (const [name, places] of Object.entries(DUNGEON_PLACES)) {
    const dungeon = dungeonNamed(name);
    for (const place of places) place.levels.forEach((level) => levelNamed(dungeon, level));
  }
  const branches = DUNGEONS.flatMap((dungeon) => dungeon.branches.map((branch) => branch.name));
  expect(branches).toEqual(expect.arrayContaining(Object.keys(DUNGEON_ENTRANCES)));
});

test("every special level of the main dungeon, Gehennom, the Mines and the Quest has a band", () => {
  for (const name of Object.keys(DUNGEON_PLACES)) {
    const labeled = DUNGEON_PLACES[name].flatMap((place) => place.levels);
    const levels = dungeonNamed(name).levels.map((level) => level.name);
    expect(labeled.sort()).toEqual(levels.sort());
  }
});
