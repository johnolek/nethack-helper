import encyclopediaJson from "../data/generated/encyclopedia.json" with { type: "json" };
import type { Attack, Monster } from "../data/game-data.ts";
import monstersJson from "../data/generated/monsters.json" with { type: "json" };
import { capitalize, slug } from "./text.ts";

export type { Attack, Monster };

export const MONSTERS = monstersJson as Monster[];

const ENCYCLOPEDIA: Record<string, string[]> = encyclopediaJson;

/** The game's own description, as paragraphs. A paragraph starting with "— " is a citation. */
export function encyclopediaText(monster: Monster): string[] {
  return ENCYCLOPEDIA[monster.id] ?? [];
}

export function hasFlag(monster: Monster, flag: string): boolean {
  return monster.flags.includes(flag);
}

export function isLawful(monster: Monster): boolean {
  return monster.alignment !== "unaligned" && monster.alignment > 0;
}

export function femaleTile(monster: Monster): number {
  return monster.tile + 1;
}

export function generatedAs(monster: Monster, flag: string): boolean {
  return monster.generationFlags.includes(flag);
}

// The second of two monsters sharing a name is addressed by its id (the human form of each werecreature)
const SLUGS = new Map<string, string>();
const taken = new Set<string>();
for (const monster of MONSTERS) {
  const nameSlug = slug(monster.name);
  const monsterSlug = taken.has(nameSlug) ? slug(monster.id) : nameSlug;
  taken.add(monsterSlug);
  SLUGS.set(monster.id, monsterSlug);
}

export function monsterSlug(monster: Monster): string {
  return SLUGS.get(monster.id)!;
}

export function monsterBySlug(monsterSlug: string): Monster | null {
  return MONSTERS.find((monster) => SLUGS.get(monster.id) === monsterSlug) ?? null;
}

export function monsterHref(monster: Monster): string {
  return `#/monster/${monsterSlug(monster)}`;
}

/** One line about a monster: its symbol, kind, level and speed */
export function monsterSummary(monster: Monster): string {
  return `${monster.symbol}  ${monster.kind}, level ${monster.level}, speed ${monster.speed}`;
}

export function monsterByName(name: string): Monster | null {
  return MONSTERS.find((monster) => monster.name === name) ?? null;
}

/** "Priest / priestess" for a monster with a name per sex */
export function displayName(monster: Monster): string {
  return capitalize(monster.male ? `${monster.male} / ${monster.female}` : monster.name);
}

// The source's color names that are not one of the sixteen
const COLOR_ALIASES: Record<string, string> = {
  lord: "magenta",
  overlord: "bright-magenta",
  domestic: "white",
  zap: "bright-blue",
  gold: "yellow",
  "dragon silver": "bright-cyan",
  paper: "white",
  leather: "brown",
  wood: "brown",
  metal: "cyan",
  clay: "brown",
  cloth: "brown",
  glass: "bright-cyan",
  iron: "cyan",
  flesh: "red",
  mineral: "gray",
  silver: "gray",
};

function colorName(color: string): string {
  return (COLOR_ALIASES[color] ?? color).replace(/ /g, "-");
}

export function colorClass(color: string): string {
  return `c-${colorName(color)}`;
}

/** The color in words. The game's "black" is drawn dark blue. */
export function colorWords(color: string): string {
  return colorName(color).replace("-", " ").replace("black", "dark blue");
}

/** A blank symbol as a no-break space, so it keeps its width */
export function symbolText(symbol: string): string {
  return symbol === " " ? "\u00a0" : symbol;
}

const RESISTANCE_NAMES: Record<string, string> = {
  fire: "fire",
  cold: "cold",
  sleep: "sleep",
  disint: "disintegration",
  elec: "shock",
  poison: "poison",
  acid: "acid",
  stone: "stoning",
};

export function resistanceName(resistance: string): string {
  return RESISTANCE_NAMES[resistance] ?? resistance;
}

export const RIDER_IDS = ["DEATH", "PESTILENCE", "FAMINE"];
