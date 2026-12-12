// What the item on one line of the inventory weighs, from weight() in src/mkobj.c
import { ARTIFACTS, baseItem } from "./artifacts";
import { inventoryName, nameOnLine } from "./inventory-line";
import { monsterByName, type Monster } from "./monsters";
import { fullName, OBJECTS, type GameObject, type Item } from "./objects";
import { plural } from "./plural";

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
function specialWeight(name: string, count: number, line: string): Weight | null {
  // inv_weight() in src/hack.c counts a hundred coins as one unit and rounds to the nearest
  if (/^gold pieces?$/.test(name)) {
    const weight = Math.floor((count + 50) / 100);
    return { min: weight, max: weight };
  }
  const glob = GLOB.exec(line);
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

function typesWeight(types: Set<GameObject>, count: number, line: string): Weight {
  const weights = [...types].map((type) => type.weight);
  const holdsItems = [...types].some((type) => CONTAINER_IDS.includes(type.id));
  const knownEmpty = /\bempty\b/.test(line);
  // An iron ball made heavier is "very heavy"
  const open = (holdsItems && !knownEmpty) || /\bvery heavy iron ball\b/.test(line);
  return { min: count * Math.min(...weights), max: open ? null : count * Math.max(...weights) };
}

/**
 * What the item or stack on one line of the inventory weighs. An item that can be several types gets
 * the lightest and the heaviest. A container counts without what it holds.
 * @returns Null when the line's name is none the game gives an item
 */
export function lineWeight(inventoryLine: string): Weight | null {
  const count = stackCount(inventoryLine);
  const [name] = nameOnLine(inventoryLine).split(" called ");
  const kind = name.replace(KIND_AFTER, "$1").replace(KIND_BEFORE, "$1");
  const types = typesByName.get(kind);
  const weight = specialWeight(name, count, inventoryLine) ?? (types ? typesWeight(types, count, inventoryLine) : null);
  if (!weight) return null;
  // eaten_stat() in src/eat.c scales the weight by what is left, down to 1
  return PARTLY_EATEN.test(inventoryLine) ? { ...weight, min: Math.min(weight.min, 1) } : weight;
}

/**
 * What the lines of the inventory weigh together
 * @returns Its max is null when a line has no upper limit or no weight
 */
export function carriedWeight(inventoryLines: string[]): Weight {
  const weights = inventoryLines.map(lineWeight);
  const min = weights.reduce((sum, weight) => sum + (weight?.min ?? 0), 0);
  const open = weights.some((weight) => !weight || weight.max === null);
  const max = open ? null : weights.reduce((sum, weight) => sum + weight!.max!, 0);
  return { min, max };
}
