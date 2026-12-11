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

test("a scroll or potion's first line says whether using it identifies it", () => {
  expect(itemMessages(itemNamed("scroll", "genocide"))[0].identifiesItself).toBe("Identifies itself.");
  expect(itemMessages(itemNamed("scroll", "scare monster"))[0].identifiesItself).toBe("Does not identify itself.");
  expect(itemMessages(itemNamed("potion", "blindness"))[0].identifiesItself).toBe("Identifies itself unless you're blind.");
});

test("the line printed when a scroll has nothing to act on says nothing about identifying it", () => {
  const none = itemMessages(itemNamed("scroll", "enchant armor"))[1];
  expect(none.msg).toBe("Your skin glows then fades.");
  expect(none.identifiesItself).toBeUndefined();
});

test("every scroll and potion records whether using it identifies it", () => {
  for (const itemClass of ["scroll", "potion"] as const) {
    const unrecorded = itemsOf(itemClass).filter((item) => itemMessages(item)[0]?.identifiesItself === undefined);
    expect(unrecorded.map((item) => item.name)).toEqual([]);
  }
});
