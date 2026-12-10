import encyclopediaJson from "../data/generated/encyclopedia.json";
import monstersJson from "../data/generated/monsters.json";
import { capitalize, slug } from "./text";

/** [kind, effect, number of dice, sides], with the AT_ and AD_ prefixes dropped */
export type Attack = [kind: string, effect: string, dice: number, sides: number];

/** One entry of include/monsters.h, with the field names scripts/build-data.ts gives it */
export interface Monster {
  id: string;
  name: string;
  male?: string;
  female?: string;
  sym: string;
  /** What the game calls the symbol's class, such as "dog or other canine" */
  cls: string;
  level: number;
  speed: number;
  ac: number;
  /** Magic resistance, percent */
  mr: number;
  align: number | "unaligned";
  /** 0 to 5: how often it is created at random */
  freq: number;
  /** The G_ flags */
  gen: string[];
  atk: Attack[];
  wt: number;
  nutr: number;
  size: string;
  res: string[];
  conveys: string[];
  m1: string[];
  m2: string[];
  m3: string[];
  diff: number;
  color: string;
  /** The male tile. The female tile is the next one in the sheet. */
  tile: number;
}

export const MONSTERS = monstersJson as unknown as Monster[];

const ENCYCLOPEDIA: Record<string, string[]> = encyclopediaJson;

/** The game's own description, as paragraphs. A paragraph starting with "— " is a citation. */
export function encyclopediaText(monster: Monster): string[] {
  return ENCYCLOPEDIA[monster.id] ?? [];
}

type FlagSet = "m1" | "m2" | "m3";

export function hasFlag(monster: Monster, flag: string, set: FlagSet = "m1"): boolean {
  return monster[set].includes(flag);
}

export function generatedAs(monster: Monster, flag: string): boolean {
  return monster.gen.includes(flag);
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
export function symbolText(sym: string): string {
  return sym === " " ? " " : sym;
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
