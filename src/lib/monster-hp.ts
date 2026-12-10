// newmonhp(), adj_lev() and golemhp() in src/makemon.c
import { RIDER_IDS, type Monster } from "./monsters";

const GOLEM_HP: Record<string, number> = {
  STRAW_GOLEM: 20,
  PAPER_GOLEM: 20,
  ROPE_GOLEM: 30,
  LEATHER_GOLEM: 40,
  GOLD_GOLEM: 60,
  WOOD_GOLEM: 50,
  FLESH_GOLEM: 40,
  CLAY_GOLEM: 70,
  STONE_GOLEM: 100,
  GLASS_GOLEM: 80,
  IRON_GOLEM: 120,
};

function isAdultDragon(monster: Monster): boolean {
  return monster.symbol === "D" && !monster.id.startsWith("BABY_");
}

/**
 * The lowest and highest level it can be created at. It gains 1 per 5 dungeon levels below its own
 * and 1 per 4 levels you are above it, loses 1 on a dungeon level shallower than its own, and
 * never passes 1.5 times its level.
 */
export function levelRange(monster: Monster): [lowest: number, highest: number] {
  if (monster.id === "WIZARD_OF_YENDOR") return [monster.level, 49];
  if (monster.level > 49) return [50, 50];
  const highest = Math.min(49, Math.floor((3 * monster.level) / 2));
  const lowest = monster.level <= 1 ? monster.level : monster.level - 1;
  return [Math.min(lowest, highest), highest];
}

export type HitPoints = { fixed: number } | { min: number; max: number; average: number };

/** The HP of a newly created one at its own level */
export function startingHp(monster: Monster): HitPoints {
  const level = monster.level;
  if (GOLEM_HP[monster.id]) return { fixed: GOLEM_HP[monster.id] };
  if (RIDER_IDS.includes(monster.id)) return { min: 11, max: 80, average: 45 };
  if (level > 49) return { fixed: 2 * (level - 6) };
  if (isAdultDragon(monster)) return { min: 5 * level, max: 8 * level, average: 6.5 * level };
  if (level <= 0) return { min: 2, max: 4, average: 2.75 };
  return { min: level + 1, max: 8 * level, average: 4.5 * level };
}

export function hpText(hp: HitPoints): string {
  return "fixed" in hp ? String(hp.fixed) : `${hp.min}–${hp.max}`;
}

export function averageHp(hp: HitPoints): number {
  return "fixed" in hp ? hp.fixed : hp.average;
}
