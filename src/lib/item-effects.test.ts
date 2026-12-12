import { describe, expect, test } from "vitest";
import { effectRows } from "./item-effects";
import { itemsOf, plainEffect, type Item, type ItemClass } from "./objects";
import { wandRecharge } from "./wand-traits";

function itemNamed(itemClass: ItemClass, name: string): Item {
  return itemsOf(itemClass).find((item) => item.name === name)!;
}

function rowKeys(item: Item): string[] {
  return effectRows(item).map((row) => row.key);
}

describe("effectRows", () => {
  test("a scroll lists cursed, uncursed, blessed and confused in that order", () => {
    expect(rowKeys(itemNamed("scroll", "identify"))).toEqual(["cursed", "uncursed", "blessed", "confused"]);
  });

  test("a ring has one unlabeled row", () => {
    expect(effectRows(itemNamed("ring", "protection"))).toEqual([{ key: "effect", facts: ["Changes AC by its enchantment."] }]);
  });

  test("a wand adds its cursed and charging rows around the note's own", () => {
    expect(rowKeys(itemNamed("wand", "light"))).toEqual(["effect", "cursed", "broken", "charging"]);
  });
});

describe("plainEffect", () => {
  test("is the uncursed row when the note has curse rows", () => {
    expect(plainEffect(itemNamed("potion", "confusion"))).toEqual(["Confuses you for 16 to 22 turns."]);
  });

  test("is the effect when curse status changes nothing", () => {
    expect(plainEffect(itemNamed("ring", "protection"))).toEqual(["Changes AC by its enchantment."]);
  });
});

describe("wandRecharge", () => {
  test("a wand that asks a direction refills to 4 to 8", () => {
    const recharge = wandRecharge(itemNamed("wand", "striking"));
    expect([recharge.cursed, recharge.uncursed, recharge.blessed]).toEqual(["0", "1–8", "4–8"]);
  });

  test("a wand that asks no direction refills to 11 to 15", () => {
    const recharge = wandRecharge(itemNamed("wand", "light"));
    expect([recharge.cursed, recharge.uncursed, recharge.blessed]).toEqual(["0", "1–15", "11–15"]);
  });

  test("a wand of wishing refills to 1", () => {
    const recharge = wandRecharge(itemNamed("wand", "wishing"));
    expect([recharge.cursed, recharge.uncursed, recharge.blessed]).toEqual(["0", "1", "1"]);
  });
});
