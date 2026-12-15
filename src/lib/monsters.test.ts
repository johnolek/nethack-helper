import { expect, test } from "vitest";
import { attackEffectColor, attackEffectLabels, attackEffects, attackKind, attackLineName, attackLines, attackNotes, attackText, damagePerTurn, damageText, hasAttackEffect, neverAttacks } from "./monster-attacks";
import { corpseEatingTurns, corpseGifts, corpseText, giftChance, givesForGood, lastingGiftNames } from "./monster-corpse";
import { hpText, levelRange, startingHp } from "./monster-hp";
import { foodTamingFacts, isTameable } from "./monster-taming";
import { cardEffects, smallCardEffects } from "./monster-card";
import { fillColor, frequencyWord, ignoresElbereth, isRandomlyGenerated, speedColor } from "./monster-traits";
import { monsterBySlug, monsterSlug, MONSTERS } from "./monsters";

function monster(slug: string) {
  return monsterBySlug(slug)!;
}

test("the second monster with a name is addressed by its id", () => {
  const werejackals = MONSTERS.filter((candidate) => candidate.name === "werejackal");
  expect(werejackals.map(monsterSlug)).toEqual(["werejackal", "human-werejackal"]);
});

test("damage per turn adds up the attacks that take HP next to you", () => {
  // soldier ant: bite 2d4, sting 3d4
  expect(damagePerTurn(monster("soldier-ant"))).toEqual({ min: 5, max: 20, average: 12.5 });
  expect(damageText(monster("soldier-ant"))).toBe("5–20");
});

test("a passive attack takes no HP on its turn", () => {
  expect(damagePerTurn(monster("floating-eye")).max).toBe(0);
  expect(attackEffects(monster("floating-eye")).map((found) => [found.effect.label, found.passive])).toEqual([["paralysis", true]]);
});

test("a weapon attack is marked as adding the weapon", () => {
  expect(damageText(monster("hill-orc"))).toBe("1–6+");
  expect(attackText(monster("hill-orc").attacks[0])).toBe("Weapon 1d6 plus its weapon");
});

test("hit points run from level + 1 to 8 a level", () => {
  expect(hpText(startingHp(monster("soldier-ant")))).toBe("4–24");
});

test("a golem always has the same hit points", () => {
  expect(startingHp(monster("iron-golem"))).toEqual({ fixed: 120 });
});

test("a monster is created from one level below its own to 1.5 times it", () => {
  expect(levelRange(monster("soldier-ant"))).toEqual([2, 4]);
});

test("a floating eye's corpse can give telepathy, and always does", () => {
  const eye = monster("floating-eye");
  expect(corpseText(eye)).toBe("Can give telepathy.");
  expect(giftChance(eye, corpseGifts(eye)[0])).toBe(100);
});

test("the corpse filter offers each lasting gift and finds the monsters that give it", () => {
  expect(lastingGiftNames()).toContain("telepathy");
  expect(lastingGiftNames()).toContain("Strength");
  expect(lastingGiftNames()).not.toContain("acid resistance");
  expect(givesForGood(monster("floating-eye"), "telepathy")).toBe(true);
  expect(givesForGood(monster("newt"), "telepathy")).toBe(false);
});

test("a newt corpse takes 3 turns to eat and a dragon's 73", () => {
  expect(monster("newt").weight).toBe(10);
  expect(corpseEatingTurns(monster("newt"))).toBe(3);
  expect(monster("red-dragon").weight).toBe(4500);
  expect(corpseEatingTurns(monster("red-dragon"))).toBe(73);
});

test("the attack filter offers stoning and finds a cockatrice by it", () => {
  expect(attackEffectLabels()).toContain("stoning");
  expect(hasAttackEffect(monster("cockatrice"), "stoning")).toBe(true);
  expect(hasAttackEffect(monster("newt"), "stoning")).toBe(false);
});

test("a horned devil is lawful and only in Gehennom, so it is never created at random", () => {
  const hornedDevil = monster("horned-devil");
  expect(hornedDevil.alignment).toBe(11);
  expect(hornedDevil.generationFlags).toContain("hell");
  expect(isRandomlyGenerated(hornedDevil)).toBe(false);
  expect(frequencyWord(hornedDevil)).toBe("Never created at random");
  expect(isRandomlyGenerated(monster("pit-fiend"))).toBe(true);
});

test("a cockatrice's stoning touch is colored red and a newt's bite has no color", () => {
  const stoningTouch = monster("cockatrice").attacks.find((attack) => attack.effect === "ston")!;
  expect(attackEffectColor(stoningTouch)).toBe("red");
  expect(attackEffectColor(monster("newt").attacks[0])).toBeNull();
});

test("a cockatrice corpse is named for what it does", () => {
  expect(corpseText(monster("cockatrice"))).toBe("Eating it, or touching it bare-handed, turns you to stone.");
});

test("a dog is tamed with food, a shopkeeper with nothing", () => {
  expect(foodTamingFacts(monster("little-dog"))).not.toBeNull();
  expect(isTameable(monster("shopkeeper"))).toBe(false);
});

test("a monster with only passive attacks never attacks", () => {
  expect(neverAttacks(monster("floating-eye"))).toBe(true);
  expect(neverAttacks(monster("gas-spore"))).toBe(true);
  expect(neverAttacks(monster("shrieker"))).toBe(true);
  expect(neverAttacks(monster("kobold-shaman"))).toBe(false);
  expect(neverAttacks(monster("soldier-ant"))).toBe(false);
});

test("the full card's top icons are its attack effects and leave its habits to the portrait", () => {
  expect(cardEffects(monster("floating-eye")).map((found) => found.effect.label)).toEqual(["paralysis", "doesn't attack"]);
  expect(cardEffects(monster("vampire")).map((found) => found.effect.label)).toEqual(["drains levels"]);
});

test("the small card's top icons are its attack effects, then its habits", () => {
  expect(smallCardEffects(monster("vampire")).map((found) => found.effect.label)).toEqual(["drains levels", "flies", "shapeshifter", "regenerates"]);
});

test("a minotaur ignores Elbereth", () => {
  expect(ignoresElbereth(monster("minotaur"))).toBe(true);
  expect(ignoresElbereth(monster("soldier-ant"))).toBe(false);
});

test("a bar is green when nearly empty and red when nearly full", () => {
  expect(fillColor(0.125)).toBe("green");
  expect(fillColor(0.5)).toBe("yellow");
  expect(fillColor(0.75)).toBe("red");
});

test("a speed bar is green below 12, yellow at 12 and red above", () => {
  expect(speedColor(9)).toBe("green");
  expect(speedColor(12)).toBe("yellow");
  expect(speedColor(13)).toBe("red");
});

test("the attack that answers your hit is named for when it happens", () => {
  expect(attackKind(monster("floating-eye").attacks[0])).toBe("When you hit it");
  expect(attackKind(monster("gas-spore").attacks[0])).toBe("When it dies");
});

test("an owlbear's two claws are one line of its card", () => {
  expect(attackLines(monster("owlbear")).map(attackLineName)).toEqual(["Claw 1d6 (twice)", "Hug 2d8"]);
});

test("a mind flayer's three tentacles are counted", () => {
  expect(attackLines(monster("mind-flayer")).map(attackLineName)).toEqual(["Weapon 1d4", "Tentacles 2d1 (3 times)"]);
});

test("a cockatrice's touch has no dice and says what it does", () => {
  const lines = attackLines(monster("cockatrice"));
  expect(lines.map(attackLineName)).toEqual(["Bite 1d3", "Touch", "When you hit it"]);
  expect(attackNotes(lines[1].attack)).toEqual(["Turns you to stone."]);
  expect(attackNotes(lines[0].attack)).toEqual([]);
});

test("a weapon attack says the weapon adds damage", () => {
  expect(attackNotes(monster("hill-orc").attacks[0])).toEqual(["Adds the damage of the weapon it is wielding."]);
});
