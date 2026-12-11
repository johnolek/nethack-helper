// Published at api/discoveries.js for pages on other sites to import
import { leanOf, readDiscoveries, totalProbability, type Candidates, type Lean, type LeftOut, type PriceRange } from "../lib/discoveries";
import { itemHref, type Item } from "../lib/objects";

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
  const mostLikelyFirst = candidates.types.toSorted((a, b) => b.probability - a.probability);
  return {
    index: candidates.line.index,
    text: candidates.line.text,
    types: mostLikelyFirst.map((item) => possibleType(item, total)),
    sell: candidates.line.sell,
    leftOut: candidates.leftOut,
  };
}

/** What each unidentified line with a price in the game's discoveries list can still be */
export function discoveryOdds(listText: string, hero: Hero): LineOdds[] {
  return readDiscoveries(listText, hero.sucker, hero.charisma).candidates.map(lineOdds);
}
