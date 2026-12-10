import { expect, test } from "vitest";
import levelMapsJson from "../data/generated/level-maps.json";
import { LEVEL_NOTES } from "../data/level-notes";
import { cellTile, levelCells } from "./levelmap";

const LEVEL_MAPS: Record<string, string[]> = levelMapsJson;
const LEVELS = Object.keys(LEVEL_MAPS);

test("every generated map has notes and every notes entry has a map", () => {
  expect(Object.keys(LEVEL_NOTES).sort()).toEqual([...LEVELS].sort());
});

test.each(LEVELS)("%s: every square has a tile", (level) => {
  const notes = LEVEL_NOTES[level];
  const rows = levelCells(level);
  rows.forEach((row, y) => row.forEach((_, x) => cellTile(rows, x, y, notes.fill ?? " ", notes.walls ?? "main")));
});

test.each(LEVELS)("%s: door marks sit on doors", (level) => {
  const map = LEVEL_MAPS[level];
  const offDoor = (LEVEL_NOTES[level].doors ?? []).filter(([, x, y]) => !"S+".includes(map[y][x]));
  expect(offDoor).toEqual([]);
});

test.each(LEVELS)("%s: spots and placed features sit on open squares", (level) => {
  const map = LEVEL_MAPS[level];
  const notes = LEVEL_NOTES[level];
  const placed = [...(notes.spots ?? []).map(([, x, y]) => [x, y]), ...(notes.features ?? []).map(([, x, y]) => [x, y])];
  const onRockOrWall = placed.filter(([x, y]) => " -|".includes(map[y][x]));
  expect(onRockOrWall).toEqual([]);
});

test.each(LEVELS)("%s: marks that vary sit inside the map", (level) => {
  const map = LEVEL_MAPS[level];
  const outside = (LEVEL_NOTES[level].varies ?? []).filter(([, x, y]) => map[y]?.[x] === undefined);
  expect(outside).toEqual([]);
});
