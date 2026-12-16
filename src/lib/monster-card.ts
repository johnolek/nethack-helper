// The wording of a monster card's tooltips and of the small card's spoken label
import { attackEffects, damagePerTurn, damageText, isArmed, rangedAttackTexts, type MonsterEffect } from "./monster-attacks";
import { hpText, levelRange, startingHp } from "./monster-hp";
import { attackTraitEffects, habitEffects, isRandomlyGenerated, resistBadges, smallCardBadges } from "./monster-traits";
import { colorWords, displayName, type Monster } from "./monsters";
import { capitalize, listWithAnd, lowerFirst } from "./text";

/** The icons at the top of the full card: what its attacks do */
export function cardEffects(monster: Monster): MonsterEffect[] {
  return [...attackEffects(monster), ...attackTraitEffects(monster)];
}

/** The icons at the top of the small card: its attacks and its habits */
export function smallCardEffects(monster: Monster): MonsterEffect[] {
  return [...cardEffects(monster), ...habitEffects(monster)];
}

export function effectTip({ effect, passive }: MonsterEffect): string {
  return `${capitalize(effect.label)}${passive ? ", when you hit it. " : ". "}${effect.shortTip ?? effect.tip}`;
}

export function damageTip(monster: Monster): string {
  const damage = damagePerTurn(monster);
  const armed = isArmed(monster);
  if (damage.max) return `The damage (dmg) it does in one turn next to you if every attack hits. The average is ${Math.round(damage.average)}.${armed ? " The weapon it is wielding adds its own damage." : ""}`;
  const ranged = rangedAttackTexts(monster);
  const fromAfar = ranged.length ? ` From a distance it uses ${listWithAnd(ranged.map(lowerFirst))}.` : "";
  return (armed ? "Its damage (dmg) comes from the weapon it is wielding." : "None of its attacks does damage (dmg) when it is next to you.") + fromAfar;
}

/** "≈7", with a "+" when a wielded weapon adds more, or the damage itself when it never varies */
export function damageAverageText(monster: Monster): string {
  const damage = damagePerTurn(monster);
  if (damage.min === damage.max) return damageText(monster);
  const plus = isArmed(monster) ? "+" : "";
  return `≈${Math.round(damage.average)}${plus}`;
}

/** "dmg 2–12", or "dmg" when its damage never varies */
export function damageLabel(monster: Monster): string {
  const damage = damagePerTurn(monster);
  if (damage.min === damage.max) return "dmg";
  return `dmg ${damage.min}–${damage.max}`;
}

export function hpTip(monster: Monster): string {
  const hp = startingHp(monster);
  if ("fixed" in hp) return `It always has ${hp.fixed} HP.`;
  return `Created at level ${monster.level}, it has ${hp.min} to ${hp.max} HP. The average is ${Math.round(hp.average)}.`;
}

/** "≈9", or "20" for a monster that always has the same HP */
export function hpAverageText(monster: Monster): string {
  const hp = startingHp(monster);
  return "fixed" in hp ? String(hp.fixed) : `≈${Math.round(hp.average)}`;
}

/** "HP 3–16", or "HP" for a monster that always has the same HP */
export function hpLabel(monster: Monster): string {
  const hp = startingHp(monster);
  return "fixed" in hp ? "HP" : `HP ${hpText(hp)}`;
}

export function levelTip(monster: Monster): string {
  const [lowest, highest] = levelRange(monster);
  if (lowest === highest) return `Level ${monster.level}.`;
  return `Level ${monster.level}. It is created at level ${lowest} to ${highest}. Its level is higher deeper in the dungeon and when your experience level is well above its own.`;
}

/** "On the map: d in red." */
export function symbolTip(monster: Monster): string {
  return `On the map: ${monster.symbol === " " ? "a blank space" : monster.symbol} in ${colorWords(monster.color)}.`;
}

export function frequencyTip(monster: Monster): string {
  if (!isRandomlyGenerated(monster)) return "Never created at random.";
  return `Frequency ${monster.frequency} of 5. On the same level, a monster of frequency 4 is created twice as often as one of frequency 2.`;
}

/** Everything on the small card, for a screen reader */
export function smallCardLabel(monster: Monster): string {
  const words = [
    displayName(monster),
    `level ${monster.level}`,
    `damage ${damageText(monster).replace("+", " plus weapon")}`,
    `HP ${hpText(startingHp(monster))}`,
    ...smallCardEffects(monster).map(({ effect }) => effect.label),
    ...resistBadges(monster).map((resist) => `resists ${resist.name}`),
    ...smallCardBadges(monster).map((badge) => badge.label),
  ];
  return words.join(", ");
}
