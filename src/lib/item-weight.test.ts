import { expect, test } from "vitest";
import { carriedWeight, lineWeight } from "./item-weight";

test("an identified item weighs what its type weighs, whatever its state", () => {
  expect(lineWeight("a blessed +1 long sword (weapon in hand)")).toEqual({ min: 40, max: 40 });
  expect(lineWeight("an uncursed potion of healing")).toEqual({ min: 20, max: 20 });
  expect(lineWeight("a cursed -1 pair of leather gloves (being worn)")).toEqual({ min: 10, max: 10 });
  expect(lineWeight("an uncursed +0 set of red dragon scales")).toEqual({ min: 40, max: 40 });
  expect(lineWeight("a potion of holy water")).toEqual({ min: 20, max: 20 });
  expect(lineWeight("an uncursed jade stone")).toEqual({ min: 1, max: 1 });
  expect(lineWeight("the blessed +2 Excalibur")).toEqual({ min: 40, max: 40 });
  expect(lineWeight("an uncursed long sword named Excalibur")).toEqual({ min: 40, max: 40 });
});

test("a Samurai's names for items are read", () => {
  expect(lineWeight("a rustproof +0 wakizashi")).toEqual({ min: 30, max: 30 });
  expect(lineWeight("an uncursed +0 pair of yugake (being worn)")).toEqual({ min: 10, max: 10 });
  expect(lineWeight("2 uncursed gunyoki")).toEqual({ min: 40, max: 40 });
  expect(lineWeight("a potion of sake")).toEqual({ min: 20, max: 20 });
  expect(lineWeight("a koto")).toEqual({ min: 30, max: 30 });
});

test("a stack weighs its count times one of it", () => {
  expect(lineWeight("3 uncursed daggers")).toEqual({ min: 30, max: 30 });
  expect(lineWeight("2 uncursed potions of healing")).toEqual({ min: 40, max: 40 });
  expect(lineWeight("12 +0 crossbow bolts (in quiver pouch)")).toEqual({ min: 12, max: 12 });
  expect(lineWeight("2 knives")).toEqual({ min: 10, max: 10 });
});

test("an unidentified item runs from its lightest type to its heaviest", () => {
  expect(lineWeight("a gray stone")).toEqual({ min: 10, max: 500 });
  expect(lineWeight("2 gray stones")).toEqual({ min: 20, max: 1000 });
  expect(lineWeight("a bubbly potion")).toEqual({ min: 20, max: 20 });
  expect(lineWeight("a scroll labeled ZELGO MER {buy 80}")).toEqual({ min: 5, max: 5 });
  expect(lineWeight("a potion called foo")).toEqual({ min: 20, max: 20 });
  expect(lineWeight("a stone called maybe luck")).toEqual({ min: 10, max: 500 });
  expect(lineWeight("a pair of jungle boots")).toEqual({ min: 15, max: 15 });
});

test("gold weighs one for each hundred pieces, to the nearest", () => {
  expect(lineWeight("30 gold pieces")).toEqual({ min: 0, max: 0 });
  expect(lineWeight("50 gold pieces")).toEqual({ min: 1, max: 1 });
  expect(lineWeight("1234 gold pieces")).toEqual({ min: 12, max: 12 });
});

test("a corpse weighs what its monster does, and a statue half as much again", () => {
  expect(lineWeight("a newt corpse")).toEqual({ min: 10, max: 10 });
  expect(lineWeight("2 lichen corpses")).toEqual({ min: 40, max: 40 });
  expect(lineWeight("a partly eaten newt corpse")).toEqual({ min: 1, max: 10 });
  expect(lineWeight("Medusa's partly eaten corpse")).toEqual({ min: 1, max: 1450 });
  expect(lineWeight("a statue of a newt")).toEqual({ min: 100, max: null });
  expect(lineWeight("a statue of Medusa")).toEqual({ min: 2175, max: null });
});

test("a tin, a figurine and an egg weigh the same whatever they are of", () => {
  expect(lineWeight("an uncursed tin of spinach")).toEqual({ min: 10, max: 10 });
  expect(lineWeight("2 tins of newt meat")).toEqual({ min: 20, max: 20 });
  expect(lineWeight("a figurine of a newt")).toEqual({ min: 50, max: 50 });
  expect(lineWeight("a cockatrice egg")).toEqual({ min: 1, max: 1 });
});

test("a container has no upper limit unless the line says it is empty, and neither has an iron ball made heavier", () => {
  expect(lineWeight("a sack containing 3 items")).toEqual({ min: 15, max: null });
  expect(lineWeight("a bag")).toEqual({ min: 15, max: null });
  expect(lineWeight("an uncursed empty sack")).toEqual({ min: 15, max: 15 });
  expect(lineWeight("a large box")).toEqual({ min: 350, max: null });
  expect(lineWeight("a heavy iron ball (chained to you)")).toEqual({ min: 480, max: 480 });
  expect(lineWeight("a very heavy iron ball (chained to you)")).toEqual({ min: 480, max: null });
});

test("a glob's size word gives its range, and partly eaten food goes down to 1", () => {
  expect(lineWeight("a small glob of gray ooze")).toEqual({ min: 1, max: 100 });
  expect(lineWeight("a very large glob of green slime")).toEqual({ min: 501, max: null });
  expect(lineWeight("a partly eaten food ration")).toEqual({ min: 1, max: 20 });
});

test("a name the game gives no item has no weight", () => {
  expect(lineWeight("2 kumquats")).toBeNull();
});

test("the lines add up, and one open line leaves the total open", () => {
  expect(carriedWeight(["3 uncursed daggers", "a gray stone", "120 gold pieces"])).toEqual({ min: 41, max: 531 });
  expect(carriedWeight(["3 uncursed daggers", "a sack containing 3 items"])).toEqual({ min: 45, max: null });
  expect(carriedWeight(["3 uncursed daggers", "2 kumquats"])).toEqual({ min: 30, max: null });
});
