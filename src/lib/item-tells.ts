import { POTION_DRINK, RING_SINK, SCROLL_READ, WAND_ENGRAVE, type Tell } from "../data/item-notes";
import type { Item, ObjectClass } from "./objects";

// Magic marker ink, from cost() in src/write.c
const SCROLL_INK: Record<string, number> = {
  light: 8,
  "gold detection": 8,
  "food detection": 8,
  "magic mapping": 8,
  amnesia: 8,
  fire: 8,
  earth: 8,
  "destroy armor": 10,
  "create monster": 10,
  punishment: 10,
  "confuse monster": 12,
  identify: 14,
  "enchant armor": 16,
  "remove curse": 16,
  "enchant weapon": 16,
  charging: 16,
  "scare monster": 20,
  "stinking cloud": 20,
  taming: 20,
  teleportation: 20,
  genocide: 30,
};

/** The base ink a magic marker spends writing the item, or null when it cannot be written */
export function markerInk(item: Item): number | null {
  if (item.class === "scroll") return SCROLL_INK[item.name] ?? null;
  if (item.class === "spellbook" && item.level) return item.level * 10;
  return null;
}

/** How each class is tried, and what the game prints for one item of it */
const TESTS: Partial<Record<ObjectClass, { label: string; src: string; tell: (name: string) => Tell | null }>> = {
  potion: { label: "Drink", src: POTION_DRINK.src, tell: (name) => POTION_DRINK.byName[name] ?? null },
  scroll: { label: "Read", src: SCROLL_READ.src, tell: (name) => SCROLL_READ.byName[name] ?? null },
  wand: { label: "Engrave", src: WAND_ENGRAVE.src, tell: wandTell },
  ring: { label: "Drop in a sink", src: RING_SINK.src, tell: ringTell },
};

function wandTell(name: string): Tell | null {
  const engraving = WAND_ENGRAVE.byName[name];
  if (!engraving) return null;
  return { msg: engraving.msg, what: engraving.what.replace("Unique message.", "").trim() };
}

function ringTell(name: string): Tell | null {
  const message = RING_SINK.byName[name];
  return message ? { msg: message } : null;
}

export interface ItemTell extends Tell {
  /** The test that prints it, such as Drink */
  label: string;
}

export function itemTell(item: Item): ItemTell | null {
  const test = TESTS[item.class];
  const tell = test?.tell(item.name);
  return test && tell ? { ...tell, label: test.label } : null;
}

/** The sources for a class's test, or null when the class has none */
export function tellSources(itemClass: ObjectClass): string | null {
  return TESTS[itemClass]?.src ?? null;
}
