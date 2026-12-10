// The wording of a monster card's tooltips and of the small card's spoken label
import { attackEffects, damagePerTurn, damageText, isArmed, rangedAttackTexts, type MonsterEffect } from "./monster-attacks";
import { hpText, levelRange, startingHp } from "./monster-hp";
import { isRandomlyGenerated, smallCardBadges, traitEffects } from "./monster-traits";
import { colorWords, displayName, type Monster } from "./monsters";
import { capitalize } from "./text";

/** The icons at the top of the card: what its attacks do, then its traits */
export function cardEffects(monster: Monster): MonsterEffect[] {
  return [...attackEffects(monster), ...traitEffects(monster)];
}

export function effectTip({ effect, passive }: MonsterEffect): string {
  return `${capitalize(effect.label)}${passive ? ", when you hit it. " : ". "}${effect.shortTip ?? effect.tip}`;
}

export function damageTip(monster: Monster): string {
  const damage = damagePerTurn(monster);
  const armed = isArmed(monster);
  if (damage.max) return `HP it takes in one turn next to you if every attack hits. Average ${Math.round(damage.average)}.${armed ? " Plus the weapon it holds." : ""}`;
  const ranged = rangedAttackTexts(monster);
  const fromAfar = ranged.length ? ` Only from a distance: ${ranged.join("; ")}.` : "";
  return (armed ? "Its damage comes from whatever weapon it holds." : "No attacks that take HP when it is next to you.") + fromAfar;
}

/** "dmg ≈7", or "dmg" when it takes no HP next to you */
export function damageLabel(monster: Monster): string {
  const damage = damagePerTurn(monster);
  return damage.max ? `dmg ≈${Math.round(damage.average)}` : "dmg";
}

export function hpTip(monster: Monster): string {
  const hp = startingHp(monster);
  if ("fixed" in hp) return `Always ${hp.fixed} hit points.`;
  return `Hit points when created at level ${monster.level}: ${hp.min} to ${hp.max}, about ${Math.round(hp.average)}.`;
}

export function hpLabel(monster: Monster): string {
  const hp = startingHp(monster);
  return "fixed" in hp ? "hp" : `hp ≈${Math.round(hp.average)}`;
}

export function levelTip(monster: Monster): string {
  const [lowest, highest] = levelRange(monster);
  if (lowest === highest) return `Level ${monster.level}.`;
  return `Level ${monster.level}. Created at level ${lowest} to ${highest}: higher deeper down and when your level is well above its own.`;
}

/** "On the map: d in red." */
export function symbolTip(monster: Monster): string {
  return `On the map: ${monster.symbol === " " ? "a blank space" : monster.symbol} in ${colorWords(monster.color)}.`;
}

export function frequencyTip(monster: Monster): string {
  if (!isRandomlyGenerated(monster)) return "Never created as a random monster.";
  return `Frequency ${monster.frequency} of 5. On the same level, a 4 appears twice as often as a 2.`;
}

/** Everything on the small card, for a screen reader */
export function smallCardLabel(monster: Monster): string {
  const words = [
    displayName(monster),
    `level ${monster.level}`,
    `damage ${damageText(monster).replace("+", " plus weapon")}`,
    `hit points ${hpText(startingHp(monster))}`,
    ...cardEffects(monster).map(({ effect }) => effect.label),
    ...smallCardBadges(monster).map((badge) => badge.label),
  ];
  return words.join(", ");
}
