// Reads the game's discoveries list (the \ command) and works out what each unidentified line can still be
import { itemsOf, OBJECTS, type GameObject, type Item } from "./objects";
import { buyPrice, CHARISMA_BANDS, sellPrice } from "./shop-prices";

const HEADINGS = [
  "Weapons",
  "Armor",
  "Rings",
  "Amulets",
  "Tools",
  "Comestibles",
  "Potions",
  "Scrolls",
  "Spellbooks",
  "Wands",
  "Coins",
  "Gems/Stones",
  "Boulders/Statues",
  "Iron balls",
  "Chains",
  "Venoms",
  "Unique items or Relics",
  "Artifacts",
  "Discovered items",
];

// An unidentified piece of glass is priced as one of two gems, from get_cost() in src/shk.c
const GLASS_PRICED_AS: Record<string, string[]> = {
  white: ["diamond", "opal"],
  blue: ["sapphire", "aquamarine"],
  red: ["ruby", "jasper"],
  "yellowish brown": ["amber", "topaz"],
  orange: ["jacinth", "agate"],
  yellow: ["citrine", "chrysoberyl"],
  black: ["black opal", "jet"],
  green: ["emerald", "jade"],
  violet: ["amethyst", "fluorite"],
};

/** What using an uncursed item does to you while you don't know what it is */
export type Lean = "good" | "neutral" | "bad";

const BAD: Record<string, string[]> = {
  scroll: ["destroy armor", "create monster", "amnesia", "fire", "punishment"],
  potion: ["confusion", "blindness", "paralysis", "hallucination", "sleeping", "sickness", "acid", "booze"],
  ring: ["hunger", "aggravate monster", "teleportation", "polymorph"],
  wand: ["create monster"],
  amulet: ["amulet of strangulation", "amulet of restful sleep"],
  armor: ["gauntlets of fumbling", "fumble boots", "levitation boots", "helm of opposite alignment", "dunce cap"],
  gem: ["loadstone"],
};
const NEUTRAL: Record<string, string[]> = {
  scroll: ["light", "gold detection", "food detection", "teleportation"],
  potion: ["levitation", "polymorph", "invisibility", "monster detection", "object detection"],
  ring: ["adornment", "levitation", "invisibility", "protection from shape changers"],
  wand: ["light", "opening", "locking", "probing", "undead turning", "secret door detection", "make invisible", "stasis"],
  amulet: ["amulet of change", "amulet of unchanging"],
  gem: ["touchstone"],
};

/** An unlisted type is good when it is magical or a real gem */
export function leanOf(item: Item): Lean {
  if (BAD[item.class]?.includes(item.name)) return "bad";
  if (NEUTRAL[item.class]?.includes(item.name)) return "neutral";
  return item.magic || (item.class === "gem" && item.material === "gemstone") ? "good" : "neutral";
}

// The names below mirror obj_typename() in src/objnam.c

function namePrefix(object: GameObject): string {
  if (object.class === "armor" && (object.slot === "gloves" || object.slot === "boots")) return "pair of ";
  if (object.name?.endsWith("dragon scales")) return "set of ";
  return "";
}

function lookInBrackets(object: GameObject): string {
  return object.look ? ` (${object.look})` : "";
}

const NAMED_BY_CLASS = ["potion", "scroll", "wand", "ring", "amulet"];

function unidentifiedName(object: GameObject): string {
  if (object.class === "spellbook") return (object.name === "novel" ? "book" : "spellbook") + lookInBrackets(object);
  if (NAMED_BY_CLASS.includes(object.class)) return object.class + lookInBrackets(object);
  const gemWord = object.class === "gem" ? (object.material === "mineral" ? " stone" : " gem") : "";
  return namePrefix(object) + (object.look || object.name) + gemWord;
}

// The look in brackets is left off because a shuffled look differs from game to game
function identifiedNames(object: GameObject): string[] {
  if (object.class === "spellbook") return [(object.unique || object.name === "novel" ? "" : "spellbook of ") + object.name];
  if (["potion", "scroll", "wand", "ring"].includes(object.class)) return [`${object.class} of ${object.name}`];
  if (object.class === "gem") return [`${object.name}`, `${object.name} stone`];
  return [namePrefix(object) + object.name];
}

const identifiedByName = new Map<string, GameObject>();
/** The objects behind each unidentified name the list can show: "scroll (ZELGO MER)", "bag" */
export const objectsByLook = new Map<string, GameObject[]>();
for (const object of OBJECTS) {
  if (object.class === "coin" || object.id === "SCR_MAIL") continue;
  if (object.name) for (const name of identifiedNames(object)) identifiedByName.set(name, object);
  if (!object.look) continue;
  const look = unidentifiedName(object);
  objectsByLook.set(look, [...(objectsByLook.get(look) ?? []), object]);
}

export interface PriceRange {
  min: number;
  max: number;
}

export interface DiscoveryLine {
  /** Where the line sits in the list, counted from 0 */
  index: number;
  text: string;
  buy: PriceRange | null;
  sell: PriceRange | null;
  /** The type, when the line is an identified item */
  known: GameObject | null;
  /** The objects with this look, when the line is an unidentified item */
  looks: GameObject[] | null;
  /** The hero's own name for the type */
  called: string | null;
}

function quotedRange(quote: string, word: string): PriceRange | null {
  const found = new RegExp(`${word} (\\d+)(?:-(\\d+))?`).exec(quote);
  return found ? { min: Number(found[1]), max: Number(found[2] ?? found[1]) } : null;
}

/**
 * "* " marks a type you know without having seen one, " called x" is your own name for it,
 * " [x]" is the plain name a Samurai is shown beside the Japanese one, and "{buy 100 sell 50}"
 * holds the prices shopkeepers have quoted.
 */
function readLine(raw: string, index: number): DiscoveryLine | null {
  let text = raw.replace(/^\s*\*?\s*/, "").replace(/\s+$/, "");
  if (!text || text.startsWith("Discoveries,") || HEADINGS.includes(text)) return null;
  const line: DiscoveryLine = { index, text, buy: null, sell: null, known: null, looks: null, called: null };
  const quote = /\s*\{([^}]*)\}$/.exec(text);
  if (quote) {
    text = text.slice(0, quote.index);
    line.text = text;
    line.buy = quotedRange(quote[1], "buy");
    line.sell = quotedRange(quote[1], "sell");
  }
  const called = / called (.*?)(?=( \([^()]*\))?$)/.exec(text);
  if (called) line.called = called[1];
  const name = text.replace(/\S+ \[([^\]]+)\]/, "$1").replace(/ called .*?(?=( \([^()]*\))?$)/, "");
  const nameWithoutLook = name.replace(/ \([^()]*\)$/, "");
  if (objectsByLook.has(name)) line.looks = objectsByLook.get(name)!;
  else if (identifiedByName.has(nameWithoutLook)) line.known = identifiedByName.get(nameWithoutLook)!;
  return line;
}

/**
 * Every type the look can belong to. A shuffled look can be anything in its shuffle group.
 * A fixed look belongs to the types that list it.
 */
export function typesBehind(looks: GameObject[]): Item[] {
  const shuffled = looks.find((object) => object.shuffleGroup);
  if (!shuffled) return looks.filter((object): object is Item => !!object.name);
  return itemsOf(shuffled.class).filter((item) => item.shuffleGroup === shuffled.shuffleGroup);
}

export interface PriceTerms {
  cha: number;
  sucker: boolean;
}

function basePrices(object: GameObject): number[] {
  if (object.id === "POT_WATER") return [object.cost, 0];
  // getprice() adds 10 for each point of enchantment
  if (object.class === "armor" || object.class === "weapon") return [object.cost, object.cost + 10, object.cost + 20, object.cost + 30];
  return [object.cost];
}

function buyPrices(object: GameObject, terms: PriceTerms): number[] {
  if (object.class === "gem" && object.material === "glass") {
    const pricedAs = GLASS_PRICED_AS[object.look ?? ""] ?? [];
    return itemsOf("gem")
      .filter((gem) => pricedAs.includes(gem.name))
      .map((gem) => buyPrice(gem.cost, terms));
  }
  return basePrices(object).flatMap((base) => [buyPrice(base, terms), buyPrice(base, { ...terms, surcharge: true })]);
}

// set_cost() offers a few zorkmids for any gem it thinks you can't tell from glass
function sellPriceSaysNothing(object: GameObject): boolean {
  return object.class === "gem" && object.material !== "mineral";
}

/**
 * The list holds the offer for a whole stack divided by its size, rounded down, so each price
 * is given both rounded as for one item and rounded down.
 */
function sellPrices(object: GameObject, terms: PriceTerms): number[] {
  const divisor = terms.sucker ? 3 : 2;
  return basePrices(object)
    .filter((base) => base >= 1)
    .flatMap((base) => {
      const plain = [sellPrice(base, { sucker: terms.sucker }), Math.floor(base / divisor)];
      if (object.class === "gem") return plain;
      return [...plain, sellPrice(base, { sucker: terms.sucker, lowball: true }), Math.floor((base * 3) / (divisor * 4))];
    });
}

// Hunger, enchantment and burnt candles move the buy price of the other classes
function chaAloneSetsBuyPrice(object: GameObject): boolean {
  return ["scroll", "potion", "ring", "wand", "spellbook", "amulet"].includes(object.class) && object.id !== "POT_WATER";
}

/** Which of a line's prices a type has to fit */
interface PricesUsed {
  buy?: boolean;
  sellMax?: boolean;
  sellMin?: boolean;
}

function fits(object: GameObject, line: DiscoveryLine, terms: PriceTerms, used: PricesUsed): boolean {
  if (used.buy && line.buy) {
    const possible = buyPrices(object, terms);
    if (!possible.includes(line.buy.min) || !possible.includes(line.buy.max)) return false;
  }
  if (!line.sell || sellPriceSaysNothing(object)) return true;
  const possible = sellPrices(object, terms);
  if (used.sellMax && !possible.includes(line.sell.max)) return false;
  return !used.sellMin || possible.includes(line.sell.min);
}

/** The prices that were left out to make something fit */
export type LeftOut = "lowSell" | "noSell" | "nothing";

// A shopkeeper short of gold or paying in credit offers less than set_cost() works out,
// so the prices least likely to be the plain formula are dropped first
const ATTEMPTS: { used: PricesUsed; leftOut: LeftOut | null }[] = [
  { used: { buy: true, sellMax: true, sellMin: true }, leftOut: null },
  { used: { buy: true, sellMax: true }, leftOut: "lowSell" },
  { used: { buy: true }, leftOut: "noSell" },
  { used: {}, leftOut: "nothing" },
];

/** A type that fits a line's prices but belongs to another line */
export interface RuledOut {
  item: Item;
  /** The identified line for the type, or the unidentified line its price pins to the type */
  owner: DiscoveryLine;
}

/** An unidentified line and the types it can still be */
export interface Candidates {
  line: DiscoveryLine;
  types: Item[];
  leftOut: LeftOut | null;
  /** Most likely first */
  ruledOut: RuledOut[];
}

function narrowByPrice(candidates: Candidates, bands: PriceTerms[]): void {
  for (const attempt of ATTEMPTS) {
    const fitting = candidates.types.filter((item) => bands.some((terms) => fits(item, candidates.line, terms, attempt.used)));
    if (!fitting.length) continue;
    candidates.types = fitting;
    candidates.leftOut = attempt.leftOut;
    return;
  }
}

/** Each line is a different type, so a line with one answer left takes that answer away from every other line */
function narrowByEachOther(all: Candidates[]): void {
  let changed = true;
  while (changed) {
    changed = false;
    for (const sure of all) {
      if (sure.types.length !== 1) continue;
      const answer = sure.types[0];
      for (const other of all) {
        if (other === sure || other.types.length < 2 || !other.types.includes(answer)) continue;
        other.types = other.types.filter((item) => item !== answer);
        changed = true;
      }
    }
  }
}

function ownerOf(item: Item, known: DiscoveryLine[], all: Candidates[]): DiscoveryLine | null {
  const knownLine = known.find((line) => line.known === item);
  if (knownLine) return knownLine;
  const pinned = all.find((candidates) => candidates.types.length === 1 && candidates.types[0] === item);
  return pinned ? pinned.line : null;
}

/** Fits each type to the prices of the line that narrowed its own types */
function ruledOutTypes(candidates: Candidates, known: DiscoveryLine[], all: Candidates[], bands: PriceTerms[]): RuledOut[] {
  // Every type of a fixed look shows this item's own look
  if (!candidates.line.looks!.some((object) => object.shuffleGroup)) return [];
  const attempt = ATTEMPTS.find((each) => each.leftOut === candidates.leftOut)!;
  const others = typesBehind(candidates.line.looks!).filter((item) => !candidates.types.includes(item));
  const fitting = others.filter((item) => bands.some((terms) => fits(item, candidates.line, terms, attempt.used)));
  const ruledOut: RuledOut[] = [];
  for (const item of mostLikelyFirst(fitting)) {
    const owner = ownerOf(item, known, all);
    if (owner) ruledOut.push({ item, owner });
  }
  return ruledOut;
}

function everyBand(sucker: boolean): PriceTerms[] {
  return CHARISMA_BANDS.map((band) => ({ cha: band.value, sucker }));
}

/** The identified lines whose buy price depends on Charisma alone */
function charismaEvidence(known: DiscoveryLine[]): DiscoveryLine[] {
  return known.filter((line) => line.buy && chaAloneSetsBuyPrice(line.known!));
}

/** One set of terms for each Charisma band that fits every line's buy price */
export function fittingTerms(evidence: DiscoveryLine[], sucker: boolean): PriceTerms[] {
  return everyBand(sucker).filter((terms) => evidence.every((line) => fits(line.known!, line, terms, { buy: true })));
}

export interface Reading {
  /** Every unidentified line */
  unidentified: Candidates[];
  /** The unidentified lines that have a price and more than one type behind their look */
  candidates: Candidates[];
  known: DiscoveryLine[];
  /** The identified lines the Charisma was worked out from */
  evidence: DiscoveryLine[];
  /** The Charisma bands that fit the evidence. Every band when there is no evidence. The hero's Charisma alone when it was given. */
  fitting: PriceTerms[];
  /** The evidence, when no Charisma band fits all of it */
  misfits: DiscoveryLine[];
  unread: DiscoveryLine[];
}

/**
 * @param charisma The hero's Charisma. Null works it out from the identified lines.
 */
export function readDiscoveries(text: string, sucker: boolean, charisma: number | null = null): Reading {
  const lines = text
    .split("\n")
    .map((raw, index) => readLine(raw, index))
    .filter((line): line is DiscoveryLine => line !== null);
  const known = lines.filter((line) => line.known);
  const knownTypes = known.map((line) => line.known);
  const all: Candidates[] = lines
    .filter((line) => line.looks)
    .map((line) => ({ line, types: typesBehind(line.looks!).filter((item) => !knownTypes.includes(item)), leftOut: null, ruledOut: [] }));
  const evidence = charisma === null ? charismaEvidence(known) : [];
  const fitting = charisma === null ? fittingTerms(evidence, sucker) : [{ cha: charisma, sucker }];
  const bands = fitting.length ? fitting : everyBand(sucker);
  for (const candidates of all) if (candidates.types.length > 1) narrowByPrice(candidates, bands);
  narrowByEachOther(all);
  for (const candidates of all) candidates.ruledOut = ruledOutTypes(candidates, known, all, bands);
  return {
    unidentified: all,
    candidates: all.filter(({ line }) => (line.buy || line.sell) && typesBehind(line.looks!).length > 1),
    known,
    evidence,
    fitting,
    misfits: fitting.length ? [] : evidence,
    unread: lines.filter((line) => !line.known && !line.looks),
  };
}

/** "scroll of identify {buy 20}" */
export function lineWithQuote(line: DiscoveryLine): string {
  return `${line.text} {${quoteText(line)}}`;
}

/** "buy 100-133 sell 50" */
export function quoteText(line: DiscoveryLine): string {
  const rangeText = (word: string, range: PriceRange | null) => (range ? `${word} ${range.min}${range.max > range.min ? `-${range.max}` : ""}` : null);
  return [rangeText("buy", line.buy), rangeText("sell", line.sell)].filter(Boolean).join(" ");
}

export function mostLikelyFirst(items: Item[]): Item[] {
  return items.toSorted((a, b) => b.probability - a.probability);
}

export function totalProbability(items: Item[]): number {
  return items.reduce((sum, item) => sum + item.probability, 0);
}

