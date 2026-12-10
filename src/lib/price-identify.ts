import { itemsOf, type Item, type ItemClass } from "./objects";
import { buyPrice, sellPrice } from "./shop-prices";

export const PRICE_CLASSES: ItemClass[] = ["scroll", "potion", "ring", "wand", "spellbook", "amulet", "armor", "tool"];

/** The items of a class that share a base price */
export interface PriceGroup {
  base: number;
  items: Item[];
  /** Uncursed water is free, and is not in the item data as a type of its own */
  water: boolean;
}

function pricedItems(itemClass: ItemClass): Item[] {
  return itemsOf(itemClass).filter((item) => !item.unique && item.id !== "FAKE_AMULET_OF_YENDOR");
}

function mostCommonFirst(a: Item, b: Item): number {
  return b.probability - a.probability || (a.name < b.name ? -1 : 1);
}

export function priceGroups(itemClass: ItemClass): PriceGroup[] {
  const itemsByBase = new Map<number, Item[]>();
  for (const item of pricedItems(itemClass)) {
    const items = itemsByBase.get(item.cost) ?? [];
    items.push(item);
    itemsByBase.set(item.cost, items);
  }
  const bases = [...itemsByBase.keys()].sort((a, b) => a - b);
  const groups = bases.map((base) => ({ base, items: itemsByBase.get(base)!.sort(mostCommonFirst), water: false }));
  if (itemClass === "potion") groups.unshift({ base: 0, items: [], water: true });
  return groups;
}

/** Water, blank paper and the like always look the same, so an unknown shuffled look is never one of them */
export function hasFixedLook(item: Item): boolean {
  return ["scroll", "potion", "spellbook", "amulet"].includes(item.class) && !item.shuffleGroup && !!item.look;
}

export type TradeMode = "buy" | "sell";

export interface Quote {
  mode: TradeMode;
  price: number;
  quantity: number;
  cha: number;
  sucker: boolean;
}

export interface PriceMatch {
  group: PriceGroup;
  /** plain: the formula alone. adjusted: with the markup or the underpayment. A number: armor enchanted that much. */
  fit: "plain" | "adjusted" | number;
}

/** The plain price and the adjusted one for a base price */
function quotedPrices(base: number, quote: Quote): [number, number] {
  if (quote.mode === "buy") {
    const plain = buyPrice(base, { cha: quote.cha, sucker: quote.sucker });
    const marked = buyPrice(base, { cha: quote.cha, sucker: quote.sucker, surcharge: true });
    return [plain * quote.quantity, marked * quote.quantity];
  }
  const stackBase = base * quote.quantity;
  return [sellPrice(stackBase, { sucker: quote.sucker }), sellPrice(stackBase, { sucker: quote.sucker, lowball: true })];
}

/** The groups a shopkeeper's price fits. A group is listed once, for the first way it fits. */
export function priceMatches(itemClass: ItemClass, groups: PriceGroup[], quote: Quote): PriceMatch[] {
  const matches: PriceMatch[] = [];
  const matched = (group: PriceGroup) => matches.some((match) => match.group === group);
  for (const group of groups) {
    const [plain, adjusted] = quotedPrices(group.base, quote);
    if (plain === quote.price) matches.push({ group, fit: "plain" });
    else if (adjusted === quote.price) matches.push({ group, fit: "adjusted" });
  }
  if (itemClass !== "armor") return matches;
  // getprice() in src/shk.c adds 10 for each point of enchantment
  for (const group of groups) {
    for (let enchantment = 1; enchantment <= 3; enchantment++) {
      if (matched(group)) break;
      if (quotedPrices(group.base + 10 * enchantment, quote).includes(quote.price)) matches.push({ group, fit: enchantment });
    }
  }
  return matches;
}
