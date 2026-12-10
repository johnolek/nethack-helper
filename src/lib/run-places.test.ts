import { expect, test } from "vitest";
import { notesByPlace, placeOf } from "./run-places";

test("a number alone or after Dlvl is a level of the main dungeon", () => {
  expect(placeOf("Dlvl 3")).toEqual({ branch: 0, level: 3, label: "Dlvl 3" });
  expect(placeOf("d12")).toEqual({ branch: 0, level: 12, label: "Dlvl 12" });
  expect(placeOf(" 7 ")).toEqual({ branch: 0, level: 7, label: "Dlvl 7" });
});

test("the Mines' named levels sort around its numbered ones", () => {
  expect(placeOf("mines 2")).toEqual({ branch: 1, level: 2, label: "Mines 2" });
  expect(placeOf("Minetown")).toEqual({ branch: 1, level: 50, label: "Minetown" });
  expect(placeOf("Mines' End")).toEqual({ branch: 1, level: 99, label: "Mines' End" });
});

test("a branch may be named without a level", () => {
  expect(placeOf("soko")).toEqual({ branch: 2, level: null, label: "Sokoban" });
  expect(placeOf("vlad's")).toEqual({ branch: 6, level: null, label: "Vlad's Tower" });
});

test("a place that fits nothing keeps its own words", () => {
  expect(placeOf("the big room")).toEqual({ branch: 8, level: null, label: "the big room" });
  expect(placeOf("")).toEqual({ branch: 9, level: null, label: "" });
});

test("notes are grouped by branch, then by level, in the order they were written", () => {
  const notes = [
    { id: "a", type: "stash", where: "Dlvl 5", text: "first" },
    { id: "b", type: "shop", where: "Minetown", text: "second" },
    { id: "c", type: "stash", where: "dlvl 2", text: "third" },
    { id: "d", type: "prayer", where: "", text: "", turn: 900 },
    { id: "e", type: "trap", where: "D5", text: "fifth" },
  ];
  const grouped = notesByPlace(notes).map((branch) => [branch.branch, branch.levels.map((level) => [level.label, level.notes.map((note) => note.id)])]);
  expect(grouped).toEqual([
    ["The Dungeons of Doom", [["Dlvl 2", ["c"]], ["Dlvl 5", ["a", "e"]]]],
    ["The Gnomish Mines", [["Minetown", ["b"]]]],
    ["Prayers", [[null, ["d"]]]],
  ]);
});
