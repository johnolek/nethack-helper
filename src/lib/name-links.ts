// Which words in a page's text name an item, a monster or a role, and where each one links to
import { UNLINKED_NAMES } from "../data/unlinked-names.ts";
import { MONSTERS, monsterHref, monsterSummary } from "./monsters.ts";
import { fullName, isListedItem, itemHref, itemSummary, OBJECTS, type Item } from "./objects.ts";
import { roleHref, ROLE_SUMMARY, ROLES } from "./roles.ts";
import { oneLine, shortened } from "./text.ts";

const TIP_LENGTH = 160;

export interface NameLink {
  href: string;
  /** One line about what the name is, shown on hover */
  tip: string;
  /** Set for a name that only links when written with these capitals, such as Medusa */
  exactName?: string;
}

export interface NameMatch {
  start: number;
  end: number;
  link: NameLink;
}

/** The ways an item is written: "potion of healing", "potions of healing", and for a spellbook "spell of" too */
function itemPhrases(item: Item): string[] {
  const name = fullName(item);
  const classWord = name.split(" of ")[0];
  if (classWord === name || classWord !== item.class) return [name];
  const rest = name.slice(classWord.length);
  const classWords = item.class === "spellbook" ? ["spellbook", "spellbooks", "spell", "spells"] : [classWord, `${classWord}s`];
  return classWords.map((word) => word + rest);
}

/** Every phrase the text is searched for. One that never links has no link, and still hides a shorter name inside it. */
function nameLinks(): Map<string, NameLink | null> {
  const links = new Map<string, NameLink | null>();
  for (const monster of MONSTERS) {
    const link: NameLink = { href: monsterHref(monster), tip: monsterSummary(monster) };
    if (/[A-Z]/.test(monster.name)) link.exactName = monster.name;
    links.set(monster.name.toLowerCase(), link);
  }
  for (const object of OBJECTS) {
    if (!isListedItem(object) || object.class === "venom") continue;
    const link: NameLink = { href: itemHref(object), tip: shortened(itemSummary(object), TIP_LENGTH) };
    for (const phrase of itemPhrases(object)) links.set(phrase.toLowerCase(), link);
  }
  // A role's name is also a monster's. Written with a capital it is the role, and otherwise it does not link.
  for (const role of ROLES) {
    for (const name of [role.name, role.female]) {
      if (name) links.set(name.toLowerCase(), { href: roleHref(role), tip: ROLE_SUMMARY, exactName: name });
    }
  }
  for (const name of UNLINKED_NAMES) links.set(name, null);
  return links;
}

function escaped(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Finds any of the names. A name ends at a letter, digit or hyphen boundary, and may carry a plural s or es. */
export function namesPattern(names: string[]): RegExp {
  const longestFirst = names.toSorted((a, b) => b.length - a.length);
  const alternatives = longestFirst.map((name) => escaped(name).replaceAll(" ", "\\s+")).join("|");
  return new RegExp(`(?<![\\w-])(?:${alternatives})(?:e?s)?(?![\\w-])`, "gi");
}

/** The lower-case names a written name can stand for: itself, and itself without a plural s or es */
export function singularForms(written: string): string[] {
  const lower = oneLine(written).toLowerCase();
  return [lower, lower.replace(/s$/, ""), lower.replace(/es$/, "")];
}

const LINKS = nameLinks();
const NAMES = namesPattern([...LINKS.keys()]);

function linkFor(written: string): NameLink | null {
  const singular = singularForms(written).find((name) => LINKS.has(name));
  const link = LINKS.get(singular ?? "") ?? null;
  if (link?.exactName && !written.startsWith(link.exactName)) return null;
  return link;
}

/** Every name in the text, in order, with where it links to */
export function nameMatches(text: string): NameMatch[] {
  const matches: NameMatch[] = [];
  for (const found of text.matchAll(NAMES)) {
    const link = linkFor(oneLine(found[0]));
    if (link) matches.push({ start: found.index, end: found.index + found[0].length, link });
  }
  return matches;
}
