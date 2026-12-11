// Published at api/names.js for pages on other sites to import
import { corpseText, leavesCorpse } from "../lib/monster-corpse";
import { MONSTERS, monsterHref, type Monster } from "../lib/monsters";
import { nameMatches, namesPattern, singularForms, type NameMatch } from "../lib/name-links";

export interface MonsterName {
  start: number;
  end: number;
  /** The monster's address on this site, from "#/" on */
  path: string;
}

/** Runs from the monster's name to "corpse" or "corpses" */
export interface CorpseName extends MonsterName {
  /** The monster page's sentence on eating the corpse */
  note: string;
}

// What a message says that is no monster: the hero's race, a spellbook's pages, a room of bees, being close to dying
const NOT_A_MONSTER = ["human", "page", "giant beehive", "death's door"];

interface WrittenMonster {
  monster: Monster;
  /** The name as the game writes it */
  name: string;
}

/**
 * Every name the game gives a monster, in lower case. A dwarf leader is written "dwarf lord" or "dwarf lady".
 * A phrase that is no monster has no monster, and still hides a name inside it.
 */
function writtenMonsters(): Map<string, WrittenMonster | null> {
  const written = new Map<string, WrittenMonster | null>();
  for (const phrase of NOT_A_MONSTER) written.set(phrase, null);
  for (const monster of MONSTERS) {
    for (const name of [monster.name, monster.male, monster.female]) {
      if (!name) continue;
      const lower = name.toLowerCase();
      // A temple's priest comes before the Priest role's own monster, which shares its names
      if (!written.has(lower)) written.set(lower, { monster, name });
    }
  }
  return written;
}

const WRITTEN = writtenMonsters();
const MONSTER_NAMES = namesPattern([...WRITTEN.keys()]);

/** A name the game writes with a capital, such as Death, is that monster only with the capital */
function monsterWritten(text: string): Monster | null {
  const singular = singularForms(text).find((name) => WRITTEN.has(name));
  const written = WRITTEN.get(singular ?? "");
  if (!written) return null;
  if (/[A-Z]/.test(written.name) && !text.startsWith(written.name)) return null;
  return written.monster;
}

function isMonsterLink(match: NameMatch): boolean {
  return match.link.href.startsWith("#/monster/");
}

/** The item and role names in the text: "skeleton key" is no skeleton, and "Wizard" is the hero's role */
function otherNames(text: string): NameMatch[] {
  return nameMatches(text).filter((match) => !isMonsterLink(match));
}

// do_screen_description() in src/pager.c starts a look line with the map symbol, eight spaces and what
// the symbol can be: "d        a dog or other canine (peaceful jackal)". That part names no monster.
const SYMBOL_MEANING = /^.? {8}[^(]*/g;

// The first word of the name the player gave a monster or an item
const GIVEN_NAME = / (?:called|named) \S+/g;

interface Span {
  start: number;
  end: number;
}

function spans(text: string, pattern: RegExp): Span[] {
  return [...text.matchAll(pattern)].map((found) => ({ start: found.index, end: found.index + found[0].length }));
}

/** The parts of a line where a monster's name is no monster */
function otherSpans(text: string): Span[] {
  return [...otherNames(text), ...spans(text, SYMBOL_MEANING), ...spans(text, GIVEN_NAME)];
}

function inside(start: number, others: Span[]): boolean {
  return others.some((other) => other.start <= start && start < other.end);
}

interface FoundMonster extends Span {
  monster: Monster;
}

function monstersIn(text: string): FoundMonster[] {
  const others = otherSpans(text);
  const monsters: FoundMonster[] = [];
  for (const found of text.matchAll(MONSTER_NAMES)) {
    const monster = monsterWritten(found[0]);
    if (!monster || inside(found.index, others)) continue;
    monsters.push({ start: found.index, end: found.index + found[0].length, monster });
  }
  return monsters;
}

/** The monsters named in a line of the game's messages, in order */
export function monsterNamesIn(text: string): MonsterName[] {
  return monstersIn(text).map(({ start, end, monster }) => ({ start, end, path: monsterHref(monster) }));
}

// corpse_xname() in src/objnam.c writes "newt corpse", "2 partly eaten newt corpses"
// and, for a monster with a name of its own, "Medusa's partly eaten corpse"
const CORPSE_AFTER_NAME = /^(?:'s?(?: [a-z]+){0,4})? corpses?\b/;

/** The corpses named in a line of the game's messages, in order */
export function corpsesIn(text: string): CorpseName[] {
  const corpses: CorpseName[] = [];
  for (const { start, end, monster } of monstersIn(text)) {
    const corpse = CORPSE_AFTER_NAME.exec(text.slice(end));
    if (!corpse || !leavesCorpse(monster)) continue;
    corpses.push({ start, end: end + corpse[0].length, path: monsterHref(monster), note: corpseText(monster) });
  }
  return corpses;
}
