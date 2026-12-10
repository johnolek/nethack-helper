import objectsJson from "../data/generated/objects.json";
import { ITEM_NOTES, type ItemNote } from "../data/item-notes";
import { slug } from "./text";

export type ItemClass = "weapon" | "armor" | "ring" | "amulet" | "tool" | "food" | "potion" | "scroll" | "spellbook" | "wand" | "gem";
export type ObjectClass = ItemClass | "coin" | "rock" | "ball" | "chain" | "venom";

/** One entry of include/objects.h, with the field names scripts/build-data.ts gives it */
export interface GameObject {
  cls: ObjectClass;
  /** The C name, such as SCR_MAIL */
  sn: string;
  name: string | null;
  /** The unidentified look */
  desc: string | null;
  /** 1 when the type is known without identifying it */
  kn?: number;
  magic?: number;
  unique?: number;
  mat?: string;
  prob?: number;
  delay?: number;
  wt: number;
  cost: number;
  sdam?: number;
  ldam?: number;
  nutr?: number;
  big?: number;
  hit?: number;
  skill?: string;
  ac?: number;
  mc?: number;
  slot?: string;
  charged?: number;
  mohs?: number;
  weptool?: number;
  school?: string;
  level?: number;
  dir?: string;
  /** A spare scroll or wand look with no type behind it */
  extra_label?: number;
  /** The group its look is shuffled within */
  shuf?: string;
  tile: number;
}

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

export function isItemClass(cls: string): cls is ItemClass {
  return ITEM_CLASSES.some((info) => info.key === cls);
}

export function isListedItem(object: GameObject): object is Item {
  return !!object.name && !object.extra_label && object.sn !== "SCR_MAIL";
}

export function itemsOf(cls: ObjectClass): Item[] {
  return OBJECTS.filter((object): object is Item => object.cls === cls && isListedItem(object));
}

const NAME_PREFIXES: Partial<Record<ObjectClass, string>> = {
  scroll: "scroll of ",
  potion: "potion of ",
  ring: "ring of ",
  wand: "wand of ",
};

export function fullName(item: Item): string {
  const namedAsSpellbook = item.cls === "spellbook" && (!!item.shuf || item.sn === "SPE_BLANK_PAPER");
  const prefix = namedAsSpellbook ? "spellbook of " : (NAME_PREFIXES[item.cls] ?? "");
  return prefix + item.name;
}

export function itemHref(item: Item): string {
  const tab = isItemClass(item.cls) ? item.cls : "all";
  return `#/items/${tab}/${slug(item.name)}`;
}

export function itemNote(item: Item): ItemNote | null {
  return ITEM_NOTES[item.cls]?.[item.name] ?? null;
}

export function itemNoteText(item: Item): string {
  const note = itemNote(item);
  return note ? note.note.join(" ") : "";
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

/** A shuffled look changes every game, so those items show their class's plain tile */
export function itemTile(item: Item): number {
  const randomAmulet = item.cls === "amulet" && !item.unique && !item.name.includes("Amulet of Yendor");
  if (item.shuf || randomAmulet) return OBJECT_TILES_START + GENERIC_TILES[item.cls]!;
  return item.tile;
}
