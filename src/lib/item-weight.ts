// What the item on one line of the inventory weighs, from weight() in src/mkobj.c
import { ARTIFACTS, baseItem } from "./artifacts";
import { inventoryName, nameOnLine } from "./inventory-line";
import { CONTENTS_ITEM, KNOWN_CONTENTS, withoutOwnName } from "./item-line";
import { monsterByName, type Monster } from "./monsters";
import { fullName, OBJECTS, type GameObject, type Item } from "./objects";
import { plural } from "./plural";

/** What is known of a line beyond its text */
export interface KnownOfLine {
  /** The lines the game listed inside the container on the line. Without them a container has no upper limit. */
  contents?: string[] | null;
  /** The names of the types the item can still be, when the discoveries list rules some of its look's types out */
  typeNames?: string[] | null;
}

export interface Weight {
  min: number;
  /** Null when the line puts no upper limit on it */
  max: number | null;
}

const CONTAINER_IDS = ["LARGE_BOX", "CHEST", "ICE_BOX", "SACK", "OILSKIN_SACK", "BAG_OF_HOLDING"];
// GemStone() in src/objnam.c leaves these gems without " stone" after their name
const GEMS_NAMED_ALONE = ["DILITHIUM_CRYSTAL", "RUBY", "DIAMOND", "SAPPHIRE", "BLACK_OPAL", "EMERALD", "OPAL"];

// Japanese_items in src/objnam.c: what a Samurai calls these
const SAMURAI_NAMES: Record<string, string> = {
  SHORT_SWORD: "wakizashi",
  BROADSWORD: "ninja-to",
  FLAIL: "nunchaku",
  GLAIVE: "naginata",
  LOCK_PICK: "osaku",
  WOODEN_HARP: "koto",
  MAGIC_HARP: "magic koto",
  KNIFE: "shito",
  PLATE_MAIL: "tanko",
  HELMET: "kabuto",
  LEATHER_GLOVES: "yugake",
  FOOD_RATION: "gunyoki",
  POT_BOOZE: "sake",
};

/** The names xname() in src/objnam.c gives an item whose type the hero knows */
function knownNames(item: Item): string[] {
  const name = fullName(item);
  if (item.id.endsWith("_DRAGON_SCALES")) return [`set of ${name}`];
  if (item.slot === "gloves" || item.slot === "boots" || item.id === "LENSES") return [`pair of ${name}`];
  if (item.id === "POT_WATER") return [name, "potion of holy water", "potion of unholy water"];
  const gemstone = item.class === "gem" && item.material === "gemstone" && !GEMS_NAMED_ALONE.includes(item.id);
  if (gemstone || item.id === "FLINT") return [`${name} stone`];
  return [name];
}

/** What an item is called when the hero has not seen it or has named its type */
function nounsFor(object: GameObject): string[] {
  if (object.class === "gem") return [object.material === "mineral" ? "stone" : "gem"];
  if (object.class === "armor") {
    if (object.slot === "helmet") return ["helm", "hat"];
    if (object.slot === "gloves" || object.slot === "boots") return [`pair of ${object.slot}`];
    return object.slot === "cloak" || object.slot === "shield" ? [object.slot] : [];
  }
  return ["potion", "scroll", "wand", "ring", "amulet", "spellbook"].includes(object.class) ? [object.class] : [];
}

const typesByName = new Map<string, Set<GameObject>>();

function addName(name: string, object: GameObject): void {
  for (const written of [name, plural(name)]) {
    const types = typesByName.get(written) ?? new Set<GameObject>();
    types.add(object);
    typesByName.set(written, types);
  }
}

for (const object of OBJECTS) {
  if (object.name) knownNames(object as Item).forEach((name) => addName(name, object));
  const samuraiName = SAMURAI_NAMES[object.id];
  if (samuraiName) knownNames({ ...object, name: samuraiName }).forEach((name) => addName(name, object));
  if (object.look) addName(inventoryName(object), object);
  nounsFor(object).forEach((noun) => addName(noun, object));
}
for (const artifact of ARTIFACTS) addName(artifact.name.replace(/^The /, ""), baseItem(artifact));

const COUNT = /^(\d+) /;

function stackCount(line: string): number {
  const count = COUNT.exec(line.trim());
  return count ? Number(count[1]) : 1;
}

const PARTLY_EATEN = /\bpartly eaten /;

// MZ_TINY to MZ_GIGANTIC in include/monflag.h
const SIZE_NUMBERS: Record<string, number> = { tiny: 0, small: 1, medium: 2, human: 2, large: 3, huge: 4, gigantic: 7 };

/** One and a half corpses. Each size has a least weight. */
function statueWeight(monster: Monster): number {
  const size = SIZE_NUMBERS[monster.size] ?? 0;
  return Math.max(Math.floor((3 * monster.weight) / 2), (2 * size + 1) * 100);
}

// "newt corpses", "Medusa's corpse", "Medusa's partly eaten corpse"
const CORPSE = /^(.*?)(?:'s)?(?: partly eaten)? corpses?$/;
const STATUE = /^statue of (?:an? |the )?(.*)$/;
// xname() names a glob for what it weighs
const GLOB = /\b(very large|small|medium|large) glob of /;
const GLOB_WEIGHTS: Record<string, Weight> = {
  small: { min: 1, max: 100 },
  medium: { min: 101, max: 300 },
  large: { min: 301, max: 500 },
  "very large": { min: 501, max: null },
};
// "tin of spinach", "figurine of a newt", "cockatrice egg"
const KIND_AFTER = /^(tins?|figurines?) of .*$/;
const KIND_BEFORE = /^.* (eggs?)$/;

/** Weights that come from a monster or from the count alone. Null when the name is none of them. */
function specialWeight(name: string, count: number, stateWords: string): Weight | null {
  // inv_weight() in src/hack.c counts a hundred coins as one unit and rounds to the nearest
  if (/^gold pieces?$/.test(name)) {
    const weight = Math.floor((count + 50) / 100);
    return { min: weight, max: weight };
  }
  const glob = GLOB.exec(stateWords);
  if (glob) return GLOB_WEIGHTS[glob[1]];
  const corpse = CORPSE.exec(name);
  const corpseMonster = corpse ? monsterByName(corpse[1]) : null;
  if (corpseMonster) return { min: count * corpseMonster.weight, max: count * corpseMonster.weight };
  const statue = STATUE.exec(name);
  const statueMonster = statue ? monsterByName(statue[1]) : null;
  // A statue can hold items
  if (statueMonster) return { min: statueWeight(statueMonster), max: null };
  return null;
}

const HOLDING = "BAG_OF_HOLDING";

// weight() counts what a bag of holding holds at a quarter, a half or double, each rounded up
const HOLDING_SHARES: Record<string, (weight: number) => number> = {
  blessed: (weight) => Math.floor((weight + 3) / 4),
  uncursed: (weight) => Math.floor((weight + 1) / 2),
  cursed: (weight) => weight * 2,
};
const BLESSING = /\b(blessed|uncursed|cursed)\b/;

/** Every way the container on the line can count what it holds. A line that doesn't give a bag of holding's blessing gets all three. */
function contentShares(types: Set<GameObject>, stateWords: string): ((weight: number) => number)[] {
  const shares: ((weight: number) => number)[] = [];
  const ids = [...types].map((type) => type.id);
  if (ids.some((id) => id !== HOLDING)) shares.push((weight) => weight);
  if (!ids.includes(HOLDING)) return shares;
  const blessing = BLESSING.exec(stateWords);
  return blessing ? [...shares, HOLDING_SHARES[blessing[1]]] : [...shares, ...Object.values(HOLDING_SHARES)];
}

/** Inside a container weight() counts gold as at least 1 */
function containedWeight(contentLine: string): Weight | null {
  const weight = lineWeight(contentLine);
  const gold = /^gold pieces?$/.test(nameOnLine(contentLine));
  return weight && gold ? { min: Math.max(1, weight.min), max: Math.max(1, weight.max!) } : weight;
}

/** What the container on the line adds for the lines listed inside it */
function contentsWeight(types: Set<GameObject>, stateWords: string, contents: string[]): Weight {
  const inside = totalWeight(contents.map(containedWeight));
  const shares = contentShares(types, stateWords);
  const lightest = Math.min(...shares.map((share) => share(inside.min)));
  const heaviest = inside.max === null ? null : Math.max(...shares.map((share) => share(inside.max!)));
  return { min: lightest, max: heaviest };
}

function typesWeight(types: Set<GameObject>, count: number, stateWords: string, contents: string[] | null): Weight {
  const weights = [...types].map((type) => type.weight);
  const own = { min: count * Math.min(...weights), max: count * Math.max(...weights) };
  const holdsItems = [...types].some((type) => CONTAINER_IDS.includes(type.id));
  if (holdsItems && contents) return totalWeight([own, contentsWeight(types, stateWords, contents)]);
  const knownEmpty = /\bempty\b/.test(stateWords);
  // An iron ball made heavier is "very heavy"
  const open = (holdsItems && !knownEmpty) || /\bvery heavy iron ball\b/.test(stateWords);
  return open ? { min: own.min, max: null } : own;
}

/** The types among them with one of the names, or all of them when none has */
function typesNamed(types: Set<GameObject>, typeNames: string[]): Set<GameObject> {
  const named = [...types].filter((type) => type.name !== null && typeNames.includes(type.name));
  return named.length ? new Set(named) : types;
}

/**
 * What the item or stack on one line of the inventory weighs. An item that can be several types gets
 * the lightest and the heaviest.
 * @returns Null when the line's name is none the game gives an item
 */
export function lineWeight(inventoryLine: string, known: KnownOfLine = {}): Weight | null {
  const count = stackCount(inventoryLine);
  const [name] = nameOnLine(inventoryLine).split(" called ");
  const kind = name.replace(KIND_AFTER, "$1").replace(KIND_BEFORE, "$1");
  const typesOfName = typesByName.get(kind);
  const types = typesOfName && known.typeNames ? typesNamed(typesOfName, known.typeNames) : typesOfName;
  const stateWords = withoutOwnName(inventoryLine);
  const weight = specialWeight(name, count, stateWords) ?? (types ? typesWeight(types, count, stateWords, known.contents ?? null) : null);
  if (!weight) return null;
  // eaten_stat() in src/eat.c scales the weight by what is left, down to 1
  return PARTLY_EATEN.test(stateWords) ? { ...weight, min: Math.min(weight.min, 1) } : weight;
}

/**
 * The weights added up
 * @returns Its max is null when one of them has no upper limit or is null
 */
export function totalWeight(weights: (Weight | null)[]): Weight {
  const min = weights.reduce((sum, weight) => sum + (weight?.min ?? 0), 0);
  const open = weights.some((weight) => !weight || weight.max === null);
  const max = open ? null : weights.reduce((sum, weight) => sum + weight!.max!, 0);
  return { min, max };
}

/** What the lines of the inventory weigh together, each as lineWeight() reads it alone */
export function carriedWeight(inventoryLines: string[]): Weight {
  return totalWeight(inventoryLines.map((line) => lineWeight(line)));
}

/** What the game listed inside a container when the hero looked into it */
export interface ListedContents {
  /** The container's name as nameOnLine() gives it: "sack", "bag called loot" */
  container: string;
  contents: string[];
}

// display_cinventory() in src/invent.c heads the list with the container's name
const CONTENTS_HEADING = /^Contents of (.*):$/;

/**
 * Reads the text window the game shows for a look into a container
 * @param lines The window's lines. The items are indented under the heading and under each class name.
 * @returns Null for any other window
 */
export function readContentsList(lines: string[]): ListedContents | null {
  const heading = CONTENTS_HEADING.exec(lines[0]?.trim() ?? "");
  if (!heading) return null;
  const itemLines = lines.slice(1).filter((line) => CONTENTS_ITEM.test(line));
  return { container: nameOnLine(heading[1]), contents: itemLines.map((line) => line.trim()) };
}

/**
 * What was listed inside the container on an inventory line
 * @param listed The latest list for each container name
 * @returns Null when no list has the line's name and its count of items, or another line has the same name
 */
export function contentsFor(inventoryLine: string, inventoryLines: string[], listed: ListedContents[]): string[] | null {
  const name = nameOnLine(inventoryLine);
  const count = KNOWN_CONTENTS.exec(inventoryLine);
  const sameName = inventoryLines.filter((line) => nameOnLine(line) === name);
  if (!count || sameName.length !== 1) return null;
  const list = listed.find((each) => each.container === name && each.contents.length === Number(count[1]));
  return list ? list.contents : null;
}
