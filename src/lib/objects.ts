import objectsJson from "../data/generated/objects.json" with { type: "json" };
import type { GameObject, ItemClass, ObjectClass } from "../data/game-data.ts";
import { ITEM_NOTES, type ItemNote } from "../data/item-notes.ts";
import { slug } from "./text.ts";

export type { GameObject, ItemClass, ObjectClass };

export type Item = GameObject & { name: string };

export const OBJECTS = objectsJson as GameObject[];

export const CLASS_TITLES: Record<Exclude<ObjectClass, "venom">, string> = {
  weapon: "Weapons",
  armor: "Armor",
  ring: "Rings",
  amulet: "Amulets",
  tool: "Tools",
  food: "Food",
  potion: "Potions",
  scroll: "Scrolls",
  spellbook: "Spellbooks",
  wand: "Wands",
  gem: "Gems and stones",
  coin: "Gold",
  rock: "Boulders and statues",
  ball: "Iron ball",
  chain: "Iron chain",
};

export interface ItemClassInfo {
  key: ItemClass;
  glyph: string;
  color: string;
  title: string;
}

/** The classes with a page of their own, in the game's inventory order */
export const ITEM_CLASSES: ItemClassInfo[] = [
  { key: "weapon", glyph: ")", color: "cyan" },
  { key: "armor", glyph: "[", color: "gray" },
  { key: "ring", glyph: "=", color: "brown" },
  { key: "amulet", glyph: '"', color: "orange" },
  { key: "tool", glyph: "(", color: "brown" },
  { key: "food", glyph: "%", color: "red" },
  { key: "potion", glyph: "!", color: "blue" },
  { key: "scroll", glyph: "?", color: "white" },
  { key: "spellbook", glyph: "+", color: "magenta" },
  { key: "wand", glyph: "/", color: "cyan" },
  { key: "gem", glyph: "*", color: "green" },
].map((info) => ({ ...info, title: CLASS_TITLES[info.key as ItemClass] }) as ItemClassInfo);

export function isItemClass(objectClass: string): objectClass is ItemClass {
  return ITEM_CLASSES.some((info) => info.key === objectClass);
}

export function isListedItem(object: GameObject): object is Item {
  return !!object.name && !object.extraLabel && object.id !== "SCR_MAIL";
}

export function itemByName(name: string): Item | null {
  return OBJECTS.filter(isListedItem).find((item) => item.name === name) ?? null;
}

export function itemsByName(names: string[]): Item[] {
  return names.map((name) => itemByName(name)).filter((item): item is Item => item !== null);
}

export function itemById(id: string): Item | null {
  return OBJECTS.filter(isListedItem).find((item) => item.id === id) ?? null;
}

export function itemsOf(objectClass: ObjectClass): Item[] {
  return OBJECTS.filter((object): object is Item => object.class === objectClass && isListedItem(object));
}

const NAME_PREFIXES: Partial<Record<ObjectClass, string>> = {
  scroll: "scroll of ",
  potion: "potion of ",
  ring: "ring of ",
  wand: "wand of ",
};

export function fullName(item: Item): string {
  const namedAsSpellbook = item.class === "spellbook" && (!!item.shuffleGroup || item.id === "SPE_BLANK_PAPER");
  const prefix = namedAsSpellbook ? "spellbook of " : (NAME_PREFIXES[item.class] ?? "");
  return prefix + item.name;
}

export function totalProbability(objects: GameObject[]): number {
  return objects.reduce((sum, object) => sum + object.probability, 0);
}

export function itemHref(item: Item): string {
  const tab = isItemClass(item.class) ? item.class : "all";
  return `#/items/${tab}/${slug(item.name)}`;
}

export function itemNote(item: Item): ItemNote | null {
  return ITEM_NOTES[item.class]?.[item.name] ?? null;
}

/** Every fact in the item's note, in the order the page shows them */
export function itemNoteFacts(item: Item): string[] {
  const note = itemNote(item);
  if (!note) return [];
  const lists = [note.effect, note.cursed, note.uncursed, note.blessed, note.confused, note.broken, note.identifying];
  return lists.flatMap((list) => list ?? []);
}

/** What an uncursed one does, or what it does whatever its curse status */
export function plainEffect(item: Item): string[] {
  const note = itemNote(item);
  return note?.effect ?? note?.uncursed ?? [];
}

/** What an uncursed one does, then how to identify it */
export function itemNoteText(item: Item): string {
  const note = itemNote(item);
  const effect = plainEffect(item);
  const identifying = note?.identifying ?? [];
  return [...effect, ...identifying].join(" ");
}

const GENERIC_TILES: Partial<Record<ObjectClass, number>> = {
  weapon: 2,
  armor: 3,
  ring: 4,
  amulet: 5,
  tool: 6,
  food: 7,
  potion: 8,
  scroll: 9,
  spellbook: 10,
  wand: 11,
  coin: 12,
  gem: 13,
};
// Every monster tile comes before the objects in the sheet
const OBJECT_TILES_START = 789;

/** One line about an item: its fixed look, its price and its note */
export function itemSummary(item: Item): string {
  const look = item.look && !item.nameKnown && !item.shuffleGroup ? `Looks like: ${item.look}. ` : "";
  const spell = item.school ? `Level ${item.level} ${item.school} spell. ` : "";
  const note = itemNoteText(item);
  return `${look}${spell}Base price ${item.cost}${note ? `. ${note}` : ""}`;
}

/** A shuffled look changes every game, so those items show their class's plain tile */
export function itemTile(item: Item): number {
  const randomAmulet = item.class === "amulet" && !item.unique && !item.name.includes("Amulet of Yendor");
  if (item.shuffleGroup || randomAmulet) return OBJECT_TILES_START + GENERIC_TILES[item.class]!;
  return item.tile;
}
