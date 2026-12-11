import { ITEM_MESSAGES, OWN_MESSAGE, POTION_DRINK, RING_SINK, SCROLL_READ, WAND_ENGRAVE, type ItemMessage, type Tell } from "../data/item-notes";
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
  return { msg: engraving.msg, what: engraving.what.replace(OWN_MESSAGE, "").trim() };
}

function ringTell(name: string): Tell | null {
  const message = RING_SINK.byName[name];
  return message ? { msg: message } : null;
}

/** Whether using the item identifies it, as a sentence, or undefined when that is not recorded */
export function identifiesItselfSentence(identifiesItself: Tell["identifiesItself"]): string | undefined {
  if (identifiesItself === undefined) return undefined;
  if (identifiesItself === true) return "Identifies itself.";
  if (identifiesItself === false) return "Does not identify itself.";
  return `Identifies itself ${identifiesItself}.`;
}

function tellMessages(use: string, tell: Tell): ItemMessage[] {
  const messages: ItemMessage[] = [{ use, msg: tell.msg, what: tell.what, identifiesItself: identifiesItselfSentence(tell.identifiesItself) }];
  if (tell.none) messages.push({ use, when: tell.noneWhen, msg: tell.none });
  return messages;
}

/** Every line the item prints: its class's test first, then its other states and uses */
export function itemMessages(item: Item): ItemMessage[] {
  const test = TESTS[item.class];
  const tell = test?.tell(item.name);
  const tested = test && tell ? tellMessages(test.label, tell) : [];
  const others = ITEM_MESSAGES[item.class]?.byName[item.name] ?? [];
  return [...tested, ...others];
}

/** How the line comes about, such as "Drink, cursed" */
export function messageLabel(message: ItemMessage): string {
  return message.when ? `${message.use}, ${message.when}` : message.use;
}

/** The sources for a class's messages, or null when the class has none */
export function messageSources(itemClass: ObjectClass): string | null {
  const testSources = TESTS[itemClass]?.src;
  const otherSources = ITEM_MESSAGES[itemClass]?.src;
  const sources = [testSources, otherSources].filter((source) => source !== undefined);
  return sources.length ? sources.join(" · ") : null;
}
