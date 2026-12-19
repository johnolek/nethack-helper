import type { IconName } from "../components/Icon.svelte";
import { attackEffects } from "./monster-attacks";
import { corpseText, hasDeadlyCorpse, lastingGifts, leavesCorpse } from "./monster-corpse";
import { levelRange } from "./monster-hp";
import type { Monster } from "./monsters";
import { listWithAnd } from "./text";

/** A line under the card's name: a deadly attack, a long paralysis or what eating it does */
export interface DangerLine {
  icon: IconName;
  color: string;
  text: string;
}

function deadlyAttackLines(monster: Monster): DangerLine[] {
  const deadly = attackEffects(monster).filter(({ effect }) => effect.color === "red");
  return deadly.map(({ effect }) => ({ icon: effect.icon, color: "red", text: effect.tip }));
}

/** The most turns its passive paralysis can last, or 0 when it has none */
export function passiveParalysisTurns(monster: Monster): number {
  const paralysis = monster.attacks.find((attack) => attack.kind === "none" && attack.effect === "plys");
  if (!paralysis) return 0;
  if (paralysis.dice) return paralysis.dice * paralysis.sides;
  // passive() in src/uhitm.c rolls (level + 1) dice when the attack names none
  const [, highestLevel] = levelRange(monster);
  return (highestLevel + 1) * paralysis.sides;
}

function paralysisLines(monster: Monster): DangerLine[] {
  const turns = passiveParalysisTurns(monster);
  if (!turns) return [];
  return [{ icon: "clock-pause", color: "yellow", text: `Hitting it can paralyze you for up to ${turns} turns.` }];
}

function corpseLines(monster: Monster): DangerLine[] {
  if (!leavesCorpse(monster)) return [];
  if (hasDeadlyCorpse(monster)) return [{ icon: "skull", color: "red", text: corpseText(monster) }];
  const gifts = lastingGifts(monster);
  if (!gifts.length) return [];
  return [{ icon: "tools-kitchen-2", color: "bright-cyan", text: giftText(gifts) }];
}

function giftText(gifts: ReturnType<typeof lastingGifts>): string {
  if (gifts.every(({ chance }) => chance >= 100)) return `Grants ${listWithAnd(gifts.map(({ gift }) => gift.name))} when eaten`;
  const chances = gifts.map(({ gift, chance }) => `${gift.name} (${Math.round(chance)}%)`);
  return `Its corpse can give ${listWithAnd(chances)}.`;
}

export function dangerLines(monster: Monster): DangerLine[] {
  return [...deadlyAttackLines(monster), ...paralysisLines(monster), ...corpseLines(monster)];
}
