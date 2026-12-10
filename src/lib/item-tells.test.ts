import { expect, test } from "vitest";
import { ITEM_MESSAGES } from "../data/item-notes";
import { itemMessages, messageLabel } from "./item-tells";
import { isItemClass, itemsOf, type Item } from "./objects";

function itemNamed(itemClass: Item["class"], name: string): Item {
  return itemsOf(itemClass).find((item) => item.name === name)!;
}

test("an item's lines start with its class's test and go on to its other states", () => {
  const messages = itemMessages(itemNamed("potion", "restore ability"));
  expect(messageLabel(messages[0])).toBe("Drink");
  expect(messages[0].msg).toBe("Wow! This makes you feel good!");
  const cursed = messages.find((message) => message.msg === "Ulch! This makes you feel mediocre!")!;
  expect(messageLabel(cursed)).toBe("Drink, cursed");
});

test("the line printed when a scroll has nothing to act on is a line of its own", () => {
  const labels = itemMessages(itemNamed("scroll", "enchant weapon")).map(messageLabel);
  expect(labels.slice(0, 2)).toEqual(["Read", "Read, with no weapon wielded"]);
});

test("a class with no test of its own still lists its lines", () => {
  const messages = itemMessages(itemNamed("amulet", "amulet of strangulation"));
  expect(messages).toEqual([{ use: "Put on", msg: "It constricts your throat!" }]);
});

test("every message is filed under an item that exists", () => {
  for (const [itemClass, table] of Object.entries(ITEM_MESSAGES)) {
    expect(isItemClass(itemClass)).toBe(true);
    const names = itemsOf(itemClass as Item["class"]).map((item) => item.name);
    expect(names).toEqual(expect.arrayContaining(Object.keys(table.byName)));
  }
});
