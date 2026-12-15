import { expect, test } from "vitest";
import { coalignedPeacefulPercent, hostileRaces, peacefulRaces } from "./monster-peace";
import { monsterBySlug } from "./monsters";

test("dwarf and gnome heroes always find a gnome peaceful, and human heroes always find it hostile", () => {
  const gnome = monsterBySlug("gnome")!;
  expect(peacefulRaces(gnome)).toEqual(["dwarf", "gnome"]);
  expect(hostileRaces(gnome)).toEqual(["human"]);
});

test("an orc hero's own kind gets no race rule, while human, elf and dwarf heroes always find it hostile", () => {
  const hillOrc = monsterBySlug("hill-orc")!;
  expect(peacefulRaces(hillOrc)).toEqual([]);
  expect(hostileRaces(hillOrc)).toEqual(["human", "elf", "dwarf"]);
});

test("a strongly aligned monster is peaceful more often toward a hero of its alignment", () => {
  // gnome: neutral, 0; hill orc: chaotic, -4
  expect(coalignedPeacefulPercent(monsterBySlug("gnome")!)).toBe(50);
  expect(coalignedPeacefulPercent(monsterBySlug("hill-orc")!)).toBe(83);
});
