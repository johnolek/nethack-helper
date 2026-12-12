import { expect, test } from "vitest";
import { acRolls, averageDamagePerTurn, averageHitDamage, hitChances, turnsSurvived } from "./monster-hits";
import { monsterBySlug } from "./monsters";

function monster(slug: string) {
  return monsterBySlug(slug)!;
}

test("a jackal, level 0 with a 1d2 bite, hits AC 10 on 19 rolls of 20", () => {
  const jackal = monster("jackal");
  expect(jackal.level).toBe(0);
  expect(jackal.attacks).toEqual([{ kind: "bite", effect: "phys", dice: 1, sides: 2 }]);
  // to-hit 10 + 10 + 0 = 20, above a d20 roll of 1 to 19
  expect(hitChances(jackal, 10)).toEqual([0.95]);
  expect(averageDamagePerTurn(jackal, 10)).toBeCloseTo(0.95 * 1.5);
});

test("a negative AC counts as a roll from -1 down to itself", () => {
  expect(acRolls(4)).toEqual([4]);
  expect(acRolls(-3)).toEqual([-1, -2, -3]);
  // jackal at AC -2: to-hit 9 or 8, so 8/20 or 7/20
  expect(hitChances(monster("jackal"), -2)[0]).toBeCloseTo((8 / 20 + 7 / 20) / 2);
});

test("the to-hit number never drops below 1, which never hits", () => {
  // jackal at AC -40: only the rolls -1 to -8 leave a to-hit above 1, giving 8/20 down to 1/20
  expect(hitChances(monster("jackal"), -40)[0]).toBeCloseTo(36 / 20 / 40);
});

test("each later attack rolls a die one side larger", () => {
  const soldierAnt = monster("soldier-ant");
  expect(soldierAnt.level).toBe(3);
  // to-hit 4 + 10 + 3 = 17
  const chances = hitChances(soldierAnt, 4);
  expect(chances[0]).toBeCloseTo(16 / 20);
  expect(chances[1]).toBeCloseTo(16 / 21);
});

test("an owlbear's hug happens when both claws hit", () => {
  const owlbear = monster("owlbear");
  expect(owlbear.level).toBe(5);
  // to-hit 0 + 10 + 5 = 15
  const chances = hitChances(owlbear, 0);
  expect(chances[2]).toBeCloseTo((14 / 20) * (14 / 21));
  // claws 1d6 average 3.5, hug 2d8 average 9
  expect(averageDamagePerTurn(owlbear, 0)).toBeCloseTo((14 / 20) * 3.5 + (14 / 21) * 3.5 + (14 / 20) * (14 / 21) * 9);
});

test("a negative AC takes a roll of 1 to its size off each hit, leaving at least 1", () => {
  // 2d4 averages 5 and the roll of 1 to 3 averages 2. Raising the results below 1 adds 5/48.
  expect(averageHitDamage({ kind: "bite", effect: "phys", dice: 2, sides: 4 }, -3)).toBeCloseTo(3 + 5 / 48);
  expect(averageHitDamage({ kind: "bite", effect: "phys", dice: 1, sides: 2 }, -2)).toBe(1);
});

test("a mind flayer's tentacle is not lowered by AC", () => {
  expect(averageHitDamage({ kind: "tent", effect: "drin", dice: 2, sides: 1 }, -10)).toBe(2);
});

test("an acid hit does its damage 1 time in 3", () => {
  expect(averageHitDamage({ kind: "bite", effect: "acid", dice: 2, sides: 6 }, 10)).toBeCloseTo(7 / 3);
});

test("a floating eye does nothing on its own turn at any AC", () => {
  expect(hitChances(monster("floating-eye"), 10)).toEqual([0]);
  expect(averageDamagePerTurn(monster("floating-eye"), 10)).toBe(0);
});

test("an engulfer rolls to hit and takes no HP on that turn", () => {
  const engulf = monster("fire-vortex").attacks[0];
  expect(engulf.kind).toBe("engl");
  // level 8 at AC 10: to-hit 28, above every d20 roll
  expect(hitChances(monster("fire-vortex"), 10)[0]).toBe(1);
  expect(averageHitDamage(engulf, 10)).toBe(0);
});

test("HP lasts the whole turns before the one that brings it to 0", () => {
  const jackal = monster("jackal");
  // 1.425 damage a turn at AC 10: 9 turns take 12.825, the tenth takes the rest of 14 HP
  expect(turnsSurvived(jackal, 10, 14)).toBe(9);
  expect(turnsSurvived(jackal, 10, 1)).toBe(0);
});
