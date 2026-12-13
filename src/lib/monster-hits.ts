// What a monster next to you does at your armor class: mattacku() and hitmu() in src/mhitu.c
import { averageRoll, takesHpAdjacent } from "./monster-attacks";
import type { Attack, Monster } from "./monsters";

const ROLLED_KINDS = ["claw", "kick", "bite", "stng", "tuch", "butt", "tent", "weap", "engl"];

/** The attack is rolled against your AC */
export function rollsToHit(attack: Attack): boolean {
  return ROLLED_KINDS.includes(attack.kind);
}

/** The attack is rolled against your AC, or is a hug that follows two hits */
export function dependsOnAc(attack: Attack): boolean {
  return rollsToHit(attack) || attack.kind === "hugs";
}

/** Every value AC_VALUE() in include/hack.h gives for an AC, each as likely as the others */
export function acRolls(ac: number): number[] {
  if (ac >= 0) return [ac];
  const rolls: number[] = [];
  for (let roll = 1; roll <= -ac; roll++) rolls.push(-roll);
  return rolls;
}

function toHitNumber(monster: Monster, acRoll: number): number {
  return Math.max(1, acRoll + 10 + monster.level);
}

// The attack at this index hits when the to-hit number is above a roll of 1 to 20 + index
function rollChance(toHit: number, index: number): number {
  return Math.min(1, (toHit - 1) / (20 + index));
}

/** How likely one outcome of the two attacks before this one is */
interface LastTwo {
  earlierHit: boolean;
  latestHit: boolean;
  chance: number;
}

function hitChanceAfter(attack: Attack, index: number, toHit: number, lastTwo: LastTwo): number {
  if (rollsToHit(attack)) return rollChance(toHit, index);
  // a hug needs no roll: it happens when the two attacks before it both hit
  if (attack.kind === "hugs") return lastTwo.earlierHit && lastTwo.latestHit ? 1 : 0;
  return 0;
}

function hitChancesForAcRoll(monster: Monster, acRoll: number): number[] {
  const toHit = toHitNumber(monster, acRoll);
  const chances: number[] = [];
  let outcomes: LastTwo[] = [{ earlierHit: false, latestHit: false, chance: 1 }];
  monster.attacks.forEach((attack, index) => {
    const next: LastTwo[] = [];
    let hitChance = 0;
    for (const outcome of outcomes) {
      const hits = hitChanceAfter(attack, index, toHit, outcome);
      hitChance += outcome.chance * hits;
      next.push({ earlierHit: outcome.latestHit, latestHit: true, chance: outcome.chance * hits });
      next.push({ earlierHit: outcome.latestHit, latestHit: false, chance: outcome.chance * (1 - hits) });
    }
    chances.push(hitChance);
    outcomes = next.filter((outcome) => outcome.chance > 0);
  });
  return chances;
}

/** The chance each of its attacks hits in one turn next to you, from 0 to 1. An attack that does not depend on AC gets 0. */
export function hitChances(monster: Monster, ac: number): number[] {
  const rolls = acRolls(ac);
  const totals = monster.attacks.map(() => 0);
  for (const acRoll of rolls) {
    const chances = hitChancesForAcRoll(monster, acRoll);
    chances.forEach((chance, index) => (totals[index] += chance));
  }
  return totals.map((total) => total / rolls.length);
}

/** The chance of each total of the dice, indexed by the total */
function diceTotals(dice: number, sides: number): number[] {
  let totals = [1];
  for (let rolled = 0; rolled < dice; rolled++) {
    const next: number[] = new Array(totals.length + sides).fill(0);
    totals.forEach((chance, total) => {
      for (let face = 1; face <= sides; face++) next[total + face] += chance / sides;
    });
    totals = next;
  }
  return totals;
}

// hitmu() takes a roll of 1 to -AC off the damage of a hit, and leaves at least 1
function averageAfterAc(dice: number, sides: number, ac: number): number {
  const totals = diceTotals(dice, sides);
  const reductions = acRolls(ac);
  let average = 0;
  totals.forEach((chance, total) => {
    for (const reduction of reductions) average += (chance * Math.max(1, total + reduction)) / reductions.length;
  });
  return average;
}

function takesHpWhenItHits(attack: Attack): boolean {
  // gulpmu() takes an engulfer's damage on later turns
  return takesHpAdjacent(attack) && attack.kind !== "engl" && attack.effect !== "dgst";
}

/** The HP one hit of the attack takes on average at an AC, or 0 for an attack that takes none */
export function averageHitDamage(attack: Attack, ac: number): number {
  if (!dependsOnAc(attack) || !takesHpWhenItHits(attack)) return 0;
  // mhitm_ad_drin() in src/uhitm.c takes the damage itself, before AC lowers it
  const loweredByAc = ac < 0 && attack.effect !== "drin";
  const average = loweredByAc ? averageAfterAc(attack.dice, attack.sides, ac) : averageRoll(attack.dice, attack.sides);
  // mhitm_ad_acid() does its damage on 1 hit in 3
  return attack.effect === "acid" ? average / 3 : average;
}

/** The HP it takes on average in one turn next to you at an AC */
export function averageDamagePerTurn(monster: Monster, ac: number): number {
  const chances = hitChances(monster, ac);
  let damage = 0;
  monster.attacks.forEach((attack, index) => (damage += chances[index] * averageHitDamage(attack, ac)));
  return damage;
}

/**
 * The whole turns next to it that the HP lasts at its average damage
 * @returns Null when it takes no HP at that AC
 */
export function turnsSurvived(monster: Monster, ac: number, hitPoints: number): number | null {
  const damagePerTurn = averageDamagePerTurn(monster, ac);
  if (damagePerTurn <= 0) return null;
  // The turn that brings the HP to 0 is not survived
  const lastTurn = Math.ceil(hitPoints / damagePerTurn);
  return Math.max(0, lastTurn - 1);
}
