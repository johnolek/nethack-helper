import { expect, test } from "vitest";
import { nameMatches } from "./name-links.ts";

function linked(text: string): string[] {
  return nameMatches(text).map((match) => `${text.slice(match.start, match.end)} ${match.link.href}`);
}

test("an item's full name links to its row", () => {
  expect(linked("A bag of holding weighs less.")).toEqual(["bag of holding #/items/tool/bag-of-holding"]);
});

test("an item named with capitals links", () => {
  expect(linked("the Bell of Opening rings")).toEqual(["Bell of Opening #/items/tool/bell-of-opening"]);
});

test("a spell named after its spellbook links to the spellbook", () => {
  const text = "Paying the first number buys a spell of clairvoyance.";
  const [match] = nameMatches(text);
  expect(text.slice(match.start, match.end)).toBe("spell of clairvoyance");
  expect(match.link.href).toBe("#/items/spellbook/clairvoyance");
  expect(match.link.tip).toBe("Level 3 divination spell. Base price 300");
});

test("a plural links, on the class word or on the name", () => {
  expect(linked("Two potions of healing and three cockatrices.")).toEqual([
    "potions of healing #/items/potion/healing",
    "cockatrices #/monster/cockatrice",
  ]);
});

test("the bare name of a potion or wand does not link", () => {
  expect(linked("Speed and healing wear off.")).toEqual([]);
});

test("the longest name wins", () => {
  expect(linked("An oilskin sack keeps water out.")).toEqual(["oilskin sack #/items/tool/oilskin-sack"]);
});

test("a name may break across a line", () => {
  expect(linked("a floating\n  eye")).toEqual(["floating\n  eye #/monster/floating-eye"]);
});

test("a name inside a longer word does not link", () => {
  expect(linked("dog-like, underdog, lichens")).toEqual(["lichens #/monster/lichen"]);
});

test("a name written with capitals links only with them", () => {
  expect(linked("Medusa turns you to stone.")).toEqual(["Medusa #/monster/medusa"]);
  expect(linked("A medusa-like gaze, the oracle of old.")).toEqual([]);
});

test("a role's name links to the role with a capital and not at all without", () => {
  expect(linked("A Wizard starts with a quarterstaff.")).toEqual(["Wizard #/role/wizard", "quarterstaff #/items/weapon/quarterstaff"]);
  expect(linked("A peaceful priest sells protection.")).toEqual([]);
  expect(linked("A Priestess sees curses.")).toEqual(["Priestess #/role/priest"]);
});

test("the Wizard of Yendor is the monster", () => {
  expect(linked("under the Wizard of Yendor")).toEqual(["Wizard of Yendor #/monster/wizard-of-yendor"]);
});

test("an everyday word that is also a name does not link", () => {
  expect(linked("Each monster's page says so. Solid rock. Death is permanent.")).toEqual([]);
});

test("a race's name does not link, and a longer monster name holding it does", () => {
  expect(linked("Human, Elf, Dwarf, Gnome and Orc. Gnomes follow a gnome ruler.")).toEqual(["gnome ruler #/monster/gnome-ruler"]);
});

test("an unlinked phrase keeps the name inside it plain", () => {
  expect(linked("The Magic Mirror of Merlin, then a mirror.")).toEqual(["mirror #/items/tool/mirror"]);
});
