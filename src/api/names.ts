// Published at api/names.js for pages on other sites to import
import { MONSTERS, monsterHref, type Monster } from "../lib/monsters";
import { nameMatches, namesPattern, singularForms, type NameMatch } from "../lib/name-links";

export interface MonsterName {
  start: number;
  end: number;
  /** The monster's address on this site, from "#/" on */
  path: string;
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

/** The monsters named in a line of the game's messages, in order */
export function monsterNamesIn(text: string): MonsterName[] {
  const others = otherSpans(text);
  const names: MonsterName[] = [];
  for (const found of text.matchAll(MONSTER_NAMES)) {
    const monster = monsterWritten(found[0]);
    if (!monster || inside(found.index, others)) continue;
    names.push({ start: found.index, end: found.index + found[0].length, path: monsterHref(monster) });
  }
  return names;
}
