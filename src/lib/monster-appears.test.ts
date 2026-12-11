import { expect, test } from "vitest";
import { appearances, appearWeight, type Place } from "./monster-appears";
import { monsterBySlug } from "./monsters";

function monster(slug: string) {
  return monsterBySlug(slug)!;
}

function namesAt(place: Place): string[] {
  return appearances(place).map((appearance) => appearance.monster.name);
}

test("the chances add up to 100", () => {
  const found = appearances({ experienceLevel: 9, depth: 12, gehennom: false });
  const total = found.reduce((sum, appearance) => sum + appearance.chance, 0);
  expect(total).toBeCloseTo(100, 6);
});

test("on dungeon level 1 at experience level 1 only difficulty 0 and 1 can appear", () => {
  // jackal 3, fox 1, kobold 1, goblin 2, sewer rat 1, grid bug 3, lichen 4, kobold zombie 1, newt 5: 21 in all
  const found = appearances({ experienceLevel: 1, depth: 1, gehennom: false });
  expect(found.length).toBe(9);
  expect(found[0].monster.name).toBe("newt");
  expect(found[0].chance).toBeCloseTo((5 * 100) / 21, 6);
  expect(found[1].monster.name).toBe("lichen");
  expect(found[1].chance).toBeCloseTo((4 * 100) / 21, 6);
});

test("a monster above the highest difficulty is absent", () => {
  // soldier ant: difficulty 7. (12 + 1) / 2 rounds down to 6, (12 + 2) / 2 is 7
  expect(namesAt({ experienceLevel: 1, depth: 12, gehennom: false })).not.toContain("soldier ant");
  expect(namesAt({ experienceLevel: 2, depth: 12, gehennom: false })).toContain("soldier ant");
});

test("a monster below the lowest difficulty is absent", () => {
  // newt: difficulty 1. 5 / 6 rounds down to 0, 6 / 6 is 1, 12 / 6 is 2
  expect(namesAt({ experienceLevel: 1, depth: 5, gehennom: false })).toContain("newt");
  expect(namesAt({ experienceLevel: 1, depth: 6, gehennom: false })).toContain("newt");
  expect(namesAt({ experienceLevel: 1, depth: 12, gehennom: false })).not.toContain("newt");
});

test("a Gehennom-only monster appears only in Gehennom", () => {
  // disenchanter: difficulty 14, frequency 2, no fire resistance
  expect(appearWeight(monster("disenchanter"), { experienceLevel: 14, depth: 30, gehennom: false })).toBe(0);
  expect(appearWeight(monster("disenchanter"), { experienceLevel: 14, depth: 30, gehennom: true })).toBe(2);
});

test("a monster that is never created in Gehennom is absent there", () => {
  // ice troll: difficulty 12, frequency 1, chaotic
  expect(appearWeight(monster("ice-troll"), { experienceLevel: 14, depth: 30, gehennom: false })).toBe(1);
  expect(appearWeight(monster("ice-troll"), { experienceLevel: 14, depth: 30, gehennom: true })).toBe(0);
});

test("a lawful monster is absent in Gehennom", () => {
  // horned devil: Gehennom only, alignment 11. tengu: difficulty 7, alignment 7, frequency 3
  expect(appearWeight(monster("horned-devil"), { experienceLevel: 14, depth: 30, gehennom: true })).toBe(0);
  expect(appearWeight(monster("tengu"), { experienceLevel: 14, depth: 30, gehennom: false })).toBe(3);
  expect(appearWeight(monster("tengu"), { experienceLevel: 14, depth: 30, gehennom: true })).toBe(0);
});

test("fire resistance adds 3 to the weight in Gehennom", () => {
  // red dragon: difficulty 20, frequency 1. baby red dragon: difficulty 13, frequency 0
  expect(appearWeight(monster("red-dragon"), { experienceLevel: 14, depth: 30, gehennom: false })).toBe(1);
  expect(appearWeight(monster("red-dragon"), { experienceLevel: 14, depth: 30, gehennom: true })).toBe(4);
  expect(appearWeight(monster("baby-red-dragon"), { experienceLevel: 14, depth: 30, gehennom: false })).toBe(0);
  expect(appearWeight(monster("baby-red-dragon"), { experienceLevel: 14, depth: 30, gehennom: true })).toBe(3);
});

test("a unique or never-random monster is absent", () => {
  // Medusa: unique, difficulty 25. giant: never random, difficulty 8, frequency 1
  expect(appearWeight(monster("medusa"), { experienceLevel: 30, depth: 25, gehennom: false })).toBe(0);
  expect(appearWeight(monster("giant"), { experienceLevel: 30, depth: 25, gehennom: false })).toBe(0);
});
