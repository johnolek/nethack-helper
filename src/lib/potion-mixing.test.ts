import { expect, test } from "vitest";
import { itemById, itemsOf, type Item } from "./objects";
import { allMixes, countPairsWithNoRecipe, mixesAmong, mixesWith, mixResults, type Mix } from "./potion-mixing";

function item(id: string): Item {
  return itemById(id)!;
}

function made(dipped: string, into: string): (string | number | undefined)[][] {
  return mixResults(item(dipped), item(into)).map((mix) => [mix.result.id, mix.chanceInThree]);
}

function named(mixes: Mix[]): string[] {
  return mixes.map((mix) => `${mix.dipped.name} + ${mix.into.name} = ${mix.result.name}`);
}

test("healing and speed make extra healing", () => {
  expect(made("POT_HEALING", "POT_SPEED")).toEqual([["POT_EXTRA_HEALING", undefined]]);
  expect(made("POT_EXTRA_HEALING", "POT_SPEED")).toEqual([]);
  expect(made("POT_FULL_HEALING", "POT_SPEED")).toEqual([]);
});

test("gain level or gain energy moves a healing potion up one step", () => {
  expect(made("POT_HEALING", "POT_GAIN_LEVEL")).toEqual([["POT_EXTRA_HEALING", undefined]]);
  expect(made("POT_HEALING", "POT_GAIN_ENERGY")).toEqual([["POT_EXTRA_HEALING", undefined]]);
  expect(made("POT_EXTRA_HEALING", "POT_GAIN_LEVEL")).toEqual([["POT_FULL_HEALING", undefined]]);
  expect(made("POT_EXTRA_HEALING", "POT_GAIN_ENERGY")).toEqual([["POT_FULL_HEALING", undefined]]);
  expect(made("POT_FULL_HEALING", "POT_GAIN_LEVEL")).toEqual([["POT_GAIN_ABILITY", undefined]]);
  expect(made("POT_FULL_HEALING", "POT_GAIN_ENERGY")).toEqual([["POT_GAIN_ABILITY", undefined]]);
});

test("a healing potion or a unicorn horn turns sickness into fruit juice and blindness, confusion or hallucination into water", () => {
  for (const dipped of ["POT_HEALING", "POT_EXTRA_HEALING", "POT_FULL_HEALING", "UNICORN_HORN"]) {
    expect(made(dipped, "POT_SICKNESS")).toEqual([["POT_FRUIT_JUICE", undefined]]);
    expect(made(dipped, "POT_HALLUCINATION")).toEqual([["POT_WATER", undefined]]);
    expect(made(dipped, "POT_BLINDNESS")).toEqual([["POT_WATER", undefined]]);
    expect(made(dipped, "POT_CONFUSION")).toEqual([["POT_WATER", undefined]]);
  }
});

test("an amethyst turns booze into fruit juice", () => {
  expect(made("AMETHYST", "POT_BOOZE")).toEqual([["POT_FRUIT_JUICE", undefined]]);
  expect(made("AMETHYST", "POT_SICKNESS")).toEqual([]);
});

test("gain level or gain energy with confusion makes booze 2 times in 3 and enlightenment the third", () => {
  const boozeOrEnlightenment = [
    ["POT_BOOZE", 2],
    ["POT_ENLIGHTENMENT", 1],
  ];
  expect(made("POT_GAIN_LEVEL", "POT_CONFUSION")).toEqual(boozeOrEnlightenment);
  expect(made("POT_GAIN_ENERGY", "POT_CONFUSION")).toEqual(boozeOrEnlightenment);
});

test("gain level or gain energy makes see invisible with fruit juice and hallucination with booze", () => {
  expect(made("POT_GAIN_LEVEL", "POT_FRUIT_JUICE")).toEqual([["POT_SEE_INVISIBLE", undefined]]);
  expect(made("POT_GAIN_ENERGY", "POT_FRUIT_JUICE")).toEqual([["POT_SEE_INVISIBLE", undefined]]);
  expect(made("POT_GAIN_LEVEL", "POT_BOOZE")).toEqual([["POT_HALLUCINATION", undefined]]);
  expect(made("POT_GAIN_ENERGY", "POT_BOOZE")).toEqual([["POT_HALLUCINATION", undefined]]);
});

test("fruit juice makes sickness with sickness and booze with enlightenment or speed", () => {
  expect(made("POT_FRUIT_JUICE", "POT_SICKNESS")).toEqual([["POT_SICKNESS", undefined]]);
  expect(made("POT_FRUIT_JUICE", "POT_ENLIGHTENMENT")).toEqual([["POT_BOOZE", undefined]]);
  expect(made("POT_FRUIT_JUICE", "POT_SPEED")).toEqual([["POT_BOOZE", undefined]]);
});

test("enlightenment makes gain level with levitation 2 times in 3 and confusion with booze", () => {
  expect(made("POT_ENLIGHTENMENT", "POT_LEVITATION")).toEqual([["POT_GAIN_LEVEL", 2]]);
  expect(made("POT_ENLIGHTENMENT", "POT_BOOZE")).toEqual([["POT_CONFUSION", undefined]]);
});

test("two potions make the same thing whichever one is dipped", () => {
  expect(made("POT_SPEED", "POT_HEALING")).toEqual([["POT_EXTRA_HEALING", undefined]]);
  expect(made("POT_CONFUSION", "POT_GAIN_LEVEL")).toEqual([
    ["POT_BOOZE", 2],
    ["POT_ENLIGHTENMENT", 1],
  ]);
  const swappedMix = mixResults(item("POT_SPEED"), item("POT_HEALING"))[0];
  expect(swappedMix.dipped.id).toBe("POT_SPEED");
  expect(swappedMix.into.id).toBe("POT_HEALING");
  const potions = itemsOf("potion");
  for (const dipped of potions) {
    for (const into of potions) {
      expect(made(dipped.id, into.id)).toEqual(made(into.id, dipped.id));
    }
  }
});

test("a potion dipped into a unicorn horn or an amethyst makes nothing", () => {
  expect(made("POT_SICKNESS", "UNICORN_HORN")).toEqual([]);
  expect(made("POT_BOOZE", "AMETHYST")).toEqual([]);
});

test("a pair with no recipe makes nothing", () => {
  expect(made("POT_HEALING", "POT_EXTRA_HEALING")).toEqual([]);
  expect(made("POT_SLEEPING", "POT_SPEED")).toEqual([]);
  expect(made("POT_HEALING", "POT_HEALING")).toEqual([]);
});

test("three potions list each pair that has a recipe", () => {
  const held = [item("POT_HEALING"), item("POT_SPEED"), item("POT_FRUIT_JUICE")];
  expect(named(mixesAmong(held))).toEqual(["healing + speed = extra healing", "speed + fruit juice = booze"]);
  expect(countPairsWithNoRecipe(held)).toBe(1);
});

test("one potion lists every recipe that uses it", () => {
  expect(named(mixesWith(item("POT_SPEED")))).toEqual(["healing + speed = extra healing", "fruit juice + speed = booze"]);
  expect(named(mixesWith(item("POT_BOOZE")))).toEqual([
    "amethyst + booze = fruit juice",
    "gain level + booze = hallucination",
    "gain energy + booze = hallucination",
    "enlightenment + booze = confusion",
  ]);
  expect(mixesWith(item("POT_SLEEPING"))).toEqual([]);
});

test("there are 37 recipe lines", () => {
  expect(allMixes().length).toBe(37);
});
