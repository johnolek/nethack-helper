// Reads one line of the inventory and works out what an unidentified item on it can be
import { objectsByLook, readDiscoveries, typesBehind, type Candidates, type DiscoveryLine, type RuledOut } from "./discoveries";
import type { GameObject, ObjectClass } from "./objects";
import { plural } from "./plural";

// The names below mirror xname() in src/objnam.c

/** The name of an item whose type the hero doesn't know: "bubbly potion" */
export function inventoryName(object: GameObject): string {
  const look = object.look!;
  if (object.class === "scroll") return object.magic ? `scroll labeled ${look}` : `${look} scroll`;
  if (object.class === "spellbook") return `${look} ${object.name === "novel" ? "book" : "spellbook"}`;
  if (object.class === "amulet") return look === "Amulet of Yendor" ? look : `${look} amulet`;
  if (["potion", "wand", "ring"].includes(object.class)) return `${look} ${object.class}`;
  if (object.class === "gem") return `${look} ${object.material === "mineral" ? "stone" : "gem"}`;
  if (object.class === "armor" && (object.slot === "gloves" || object.slot === "boots")) return `pair of ${look}`;
  return look;
}

// An identified line keeps its look in brackets: "potion of healing (pink)"
const LOOK_IN_BRACKETS = / \(([^()]*)\)$/;

/** The inventory's name for the look that is a ruled-out type: "pink potion". Empty when the list doesn't show the look. */
export function ownerName(ruledOut: RuledOut): string {
  const owner = ruledOut.owner;
  if (owner.looks) return inventoryName(owner.looks[0]);
  const look = LOOK_IN_BRACKETS.exec(owner.text);
  return look ? inventoryName({ ...ruledOut.item, look: look[1] }) : "";
}

// An item the hero has named shows that name in place of its look: "potion called foo"
const CLASS_BY_CALLED_NOUN: Record<string, ObjectClass> = {
  potion: "potion",
  scroll: "scroll",
  wand: "wand",
  spellbook: "spellbook",
  ring: "ring",
  amulet: "amulet",
  gem: "gem",
  stone: "gem",
  cloak: "armor",
  helm: "armor",
  hat: "armor",
  "pair of gloves": "armor",
  "pair of boots": "armor",
};

const listNameByInventoryName = new Map<string, string>();
for (const [listName, objects] of objectsByLook) {
  if (typesBehind(objects).length < 2) continue;
  const name = inventoryName(objects[0]);
  listNameByInventoryName.set(name, listName);
  listNameByInventoryName.set(plural(name), listName);
}
const classByCalledNoun = new Map<string, ObjectClass>();
for (const [noun, objectClass] of Object.entries(CLASS_BY_CALLED_NOUN)) {
  classByCalledNoun.set(noun, objectClass);
  classByCalledNoun.set(plural(noun), objectClass);
}

// What doname() in src/objnam.c puts before the name: a count or an article, then what is known of the item's state
const BEFORE_NAME =
  /^(?:(?:an?|the|some|\d+) )?(?:(?:empty|cursed|blessed|uncursed|trapped|locked|unlocked|broken|greased|poisoned|very|thoroughly|rusty|cracked|burnt|corroded|rotted|fixed|rustproof|corrodeproof|fireproof|tempered|rotproof|[+-]\d+|partly used|partly eaten|diluted|historic|moist|wet) )*/;
// The price_quotes option adds the prices shopkeepers have quoted: " {buy 80 sell 40}"
const QUOTE = / \{[^}]*\}$/;
// " (being worn)", " (0:5)", " (unpaid, 80 zorkmids)"
const NOTES_IN_BRACKETS = /(?: \([^()]*\))+$/;
const CONTENTS = / containing \d+ items?$/;
// The hero's name for this one item
const OWN_NAME = / named .*$/;

/** An unidentified item whose look more than one type can have */
export interface InventoryItem {
  /** The item's line in the discoveries list without its prices: "scroll (ZELGO MER)". Null when the hero's name for the type hides the look. */
  listName: string | null;
  class: ObjectClass;
  /** The hero's own name for the type */
  called: string | null;
  /** " {buy 80}", or empty */
  quote: string;
}

/** The item's name on the line, without its count, its state, the notes after it and the hero's name for it: "bubbly potions" */
export function nameOnLine(line: string): string {
  return line.trim().replace(QUOTE, "").replace(NOTES_IN_BRACKETS, "").replace(CONTENTS, "").replace(OWN_NAME, "").replace(BEFORE_NAME, "");
}

export function readInventoryLine(line: string): InventoryItem | null {
  const quote = QUOTE.exec(line.trim())?.[0] ?? "";
  const name = nameOnLine(line);
  const [nameForType, called = null] = name.split(/ called (.*)/);
  const listName = listNameByInventoryName.get(nameForType) ?? null;
  if (listName) return { listName, class: objectsByLook.get(listName)![0].class, called, quote };
  const calledClass = classByCalledNoun.get(nameForType);
  if (called === null || !calledClass) return null;
  return { listName: null, class: calledClass, called, quote };
}

function isLineOf(item: InventoryItem, line: DiscoveryLine): boolean {
  if (item.listName) return line.looks === objectsByLook.get(item.listName);
  return line.called === item.called && line.looks![0].class === item.class;
}

/** Types that share a look ("bag", "gray stone") each have their own line and prices */
function anyOf(listed: Candidates[]): Candidates {
  const types = new Set(listed.flatMap((candidates) => candidates.types));
  return { line: { ...listed[0].line, buy: null, sell: null }, types: [...types], leftOut: null, ruledOut: [] };
}

/**
 * What the item on an inventory line can still be
 * @param listText The discoveries list. It rules out the identified types and holds the prices.
 * @param charisma The hero's Charisma. Null works it out from the list's identified lines.
 * @returns Null when readInventoryLine() is null for the line, or the hero's own name for the type is on no line of the list or on more than one
 */
export function itemCandidates(inventoryLine: string, listText: string, sucker: boolean, charisma: number | null = null): Candidates | null {
  const item = readInventoryLine(inventoryLine);
  if (!item) return null;
  const listed = readDiscoveries(listText, sucker, charisma).unidentified.filter((candidates) => isLineOf(item, candidates.line));
  if (listed.length === 1) return listed[0];
  if (listed.length > 1) return item.listName ? anyOf(listed) : null;
  if (!item.listName) return null;
  // A list read before the hero saw the item has no line for it
  const withItem = readDiscoveries(`${listText}\n${item.listName}${item.quote}`, sucker, charisma);
  return withItem.unidentified.find((candidates) => isLineOf(item, candidates.line)) ?? null;
}
