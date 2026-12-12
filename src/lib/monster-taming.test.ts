import { expect, test } from "vitest";
import { magicTamingColor, throwingFoods } from "./monster-taming";
import { monsterBySlug } from "./monsters";

test("only a banana tames an ape or a monkey", () => {
  expect(throwingFoods(monsterBySlug("ape")!)).toEqual(["banana"]);
  expect(throwingFoods(monsterBySlug("monkey")!)).toEqual(["banana"]);
});

test("a horse takes fruit and a dog or cat takes meat", () => {
  expect(throwingFoods(monsterBySlug("pony")!)).toEqual(["apple", "carrot"]);
  expect(throwingFoods(monsterBySlug("kitten")!)).toEqual(["tripe ration", "meatball", "meat stick"]);
});

test("food tames nothing else", () => {
  expect(throwingFoods(monsterBySlug("floating-eye")!)).toEqual([]);
});

test("magic taming is yellow when the monster resists it more often than not", () => {
  expect(magicTamingColor(monsterBySlug("ape")!)).toBe("green");
  expect(magicTamingColor(monsterBySlug("ki-rin")!)).toBe("yellow");
  expect(magicTamingColor(monsterBySlug("medusa")!)).toBe("red");
});
