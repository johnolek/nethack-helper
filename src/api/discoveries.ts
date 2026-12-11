// Published at api/discoveries.js for pages on other sites to import
import { leanOf, mostLikelyFirst, readDiscoveries, totalProbability, type Candidates, type Lean, type LeftOut, type PriceRange, type RuledOut } from "../lib/discoveries";
import { itemCandidates, ownerName, readInventoryLine } from "../lib/inventory-line";
import { itemHref, itemNote, type Item } from "../lib/objects";

export { chargedAsSucker, type Shopper } from "../lib/sucker";
export type { Lean, LeftOut, PriceRange };

export interface Hero {
  /** Null works the Charisma out from the identified lines that have a buy price */
  charisma: number | null;
  /** Shopkeepers charge a third more, which chargedAsSucker() tells */
  sucker: boolean;
}

export interface PossibleType {
  name: string;
  /** From 0 to 1. Null when the game never makes any of the line's types at random. */
  share: number | null;
  lean: Lean;
  /** The type's address on this site, from "#/" on */
  path: string;
}

export interface LineOdds {
  /** Where the line sits in the list, counted from 0 */
  index: number;
  text: string;
  /** Most likely first */
  types: PossibleType[];
  /** The sell prices quoted on the line */
  sell: PriceRange | null;
  leftOut: LeftOut | null;
}

function possibleType(item: Item, total: number): PossibleType {
  return {
    name: item.name,
    share: total ? item.probability / total : null,
    lean: leanOf(item),
    path: itemHref(item),
  };
}

function lineOdds(candidates: Candidates): LineOdds {
  const total = totalProbability(candidates.types);
  return {
    index: candidates.line.index,
    text: candidates.line.text,
    types: mostLikelyFirst(candidates.types).map((item) => possibleType(item, total)),
    sell: candidates.line.sell,
    leftOut: candidates.leftOut,
  };
}

/** What each unidentified line with a price in the game's discoveries list can still be */
export function discoveryOdds(listText: string, hero: Hero): LineOdds[] {
  return readDiscoveries(listText, hero.sucker, hero.charisma).candidates.map(lineOdds);
}

export interface ItemType extends PossibleType {
  /** The base price */
  cost: number;
  /** The first line of the site's note on the type. Empty when it has none. */
  note: string;
}

export interface RuledOutType extends Omit<ItemType, "share"> {
  /** The inventory's name for the look that is this type: "pink potion". Empty when the list doesn't show it. */
  owner: string;
}

export interface ItemOdds {
  /** Most likely first */
  types: ItemType[];
  /** Types that fit the item's prices but are another look. Most likely first. */
  ruledOut: RuledOutType[];
  /** The prices shopkeepers have quoted for the item's type */
  buy: PriceRange | null;
  sell: PriceRange | null;
  leftOut: LeftOut | null;
}

function itemType(item: Item, total: number): ItemType {
  const note = itemNote(item);
  return { ...possibleType(item, total), cost: item.cost, note: note ? note.note[0] : "" };
}

function ruledOutType(ruledOut: RuledOut): RuledOutType {
  const { share: _share, ...type } = itemType(ruledOut.item, 0);
  return { ...type, owner: ownerName(ruledOut) };
}

/** Whether a line of the inventory is an unidentified item whose look more than one type can have */
export function isUnidentified(inventoryLine: string): boolean {
  return readInventoryLine(inventoryLine) !== null;
}

/**
 * What the item on one line of the inventory can still be, priced or not
 * @param listText The game's discoveries list
 * @returns Null when isUnidentified() is false for the line, or the hero's own name for the type is on no line of the list or on more than one
 */
export function itemOdds(inventoryLine: string, listText: string, hero: Hero): ItemOdds | null {
  const candidates = itemCandidates(inventoryLine, listText, hero.sucker, hero.charisma);
  if (!candidates) return null;
  const total = totalProbability(candidates.types);
  return {
    types: mostLikelyFirst(candidates.types).map((item) => itemType(item, total)),
    ruledOut: candidates.ruledOut.map(ruledOutType),
    buy: candidates.line.buy,
    sell: candidates.line.sell,
    leftOut: candidates.leftOut,
  };
}
