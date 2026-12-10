import { expect, test } from "vitest";
import { priceGroups, priceMatches, type Quote } from "./price-identify";

const QUOTE: Quote = { mode: "buy", price: 0, quantity: 1, cha: 11, sucker: false };

function matchedBases(itemClass: "scroll" | "spellbook" | "armor", quote: Partial<Quote>): [number, string | number][] {
  return priceMatches(itemClass, priceGroups(itemClass), { ...QUOTE, ...quote }).map((match) => [match.group.base, match.fit]);
}

test("the only scroll at base 20 is identify", () => {
  const group = priceGroups("scroll").find((candidate) => candidate.base === 20)!;
  expect(group.items.map((item) => item.name)).toEqual(["identify"]);
});

test("potions get a free group for uncursed water", () => {
  const [first] = priceGroups("potion");
  expect(first).toEqual({ base: 0, items: [], water: true });
});

test("a buy price of 133 is base 100 with the markup", () => {
  expect(matchedBases("scroll", { price: 133 })).toEqual([[100, "adjusted"]]);
});

test("a price for a stack is the single price times the stack", () => {
  expect(matchedBases("scroll", { price: 60, quantity: 3 })).toEqual([[20, "plain"]]);
});

test("a sell offer of 150 fits base 300 at a normal shopkeeper and base 400 at one who underpays", () => {
  expect(matchedBases("spellbook", { mode: "sell", price: 150 })).toEqual([
    [300, "plain"],
    [400, "adjusted"],
  ]);
});

test("armor that fits no base price is tried with one to three points of enchantment", () => {
  // elven mithril is the only armor at base 240
  expect(matchedBases("armor", { price: 260 })).toContainEqual([240, 2]);
});
