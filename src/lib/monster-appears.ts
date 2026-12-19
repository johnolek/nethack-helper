import { generatedAs, isLawful, MONSTERS, type Monster } from "./monsters";

export type LevelAlignment = "lawful" | "neutral" | "chaotic";

export interface Place {
  experienceLevel: number;
  depth: number;
  gehennom: boolean;
  /** The alignment dat/dungeon.lua gives the level, or its dungeon when the level has none. Null for neither. */
  alignment: LevelAlignment | null;
}

// monmin_difficulty in include/monst.h
function lowestDifficulty(place: Place): number {
  return Math.floor(place.depth / 6);
}

// monmax_difficulty in include/monst.h
function highestDifficulty(place: Place): number {
  return Math.floor((place.depth + place.experienceLevel) / 2);
}

// uncommon() in src/makemon.c: Gehennom leaves out lawful monsters, everywhere else leaves out G_HELL ones
function leftOutOfRandomCreation(monster: Monster, place: Place): boolean {
  if (generatedAs(monster, "nogen")) return true;
  if (generatedAs(monster, "uniq")) return true;
  if (place.gehennom) return isLawful(monster);
  return generatedAs(monster, "hell");
}

// temperature_shift() in src/makemon.c: mklev() makes a Gehennom level hot
function temperatureShift(monster: Monster, place: Place): number {
  const likesHeat = monster.resists.includes("fire");
  return place.gehennom && likesHeat ? 3 : 0;
}

// A_NONE in include/align.h
const UNALIGNED = -128;
// ALIGNWEIGHT in include/global.h
const ALIGN_WEIGHT = 4;

// align_shift() in src/makemon.c. C drops the fraction of a division toward zero.
function alignShift(monster: Monster, place: Place): number {
  const alignment = monster.alignment === "unaligned" ? UNALIGNED : monster.alignment;
  if (place.alignment === "lawful") return Math.trunc((alignment + 20) / (2 * ALIGN_WEIGHT));
  if (place.alignment === "neutral") return Math.trunc((20 - Math.abs(alignment)) / ALIGN_WEIGHT);
  if (place.alignment === "chaotic") return Math.trunc((20 - alignment) / (2 * ALIGN_WEIGHT));
  return 0;
}

/** The weight rndmonst() gives the monster here, 0 when it cannot be picked */
export function appearWeight(monster: Monster, place: Place): number {
  if (monster.difficulty < lowestDifficulty(place)) return 0;
  if (monster.difficulty > highestDifficulty(place)) return 0;
  if (leftOutOfRandomCreation(monster, place)) return 0;
  if (place.gehennom && generatedAs(monster, "nohell")) return 0;
  const weight = monster.frequency + alignShift(monster, place) + temperatureShift(monster, place);
  return Math.max(0, weight);
}

export interface Appearance {
  monster: Monster;
  /** Percent */
  chance: number;
}

function totalWeight(place: Place): number {
  let total = 0;
  for (const monster of MONSTERS) total += appearWeight(monster, place);
  return total;
}

/** Every monster that can be created at random here, likeliest first */
export function appearances(place: Place): Appearance[] {
  const total = totalWeight(place);
  const candidates = MONSTERS.filter((monster) => appearWeight(monster, place) > 0);
  const found = candidates.map((monster) => ({ monster, chance: (appearWeight(monster, place) * 100) / total }));
  return found.sort((first, second) => second.chance - first.chance);
}
