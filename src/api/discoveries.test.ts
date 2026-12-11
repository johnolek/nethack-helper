import { expect, test } from "vitest";
import { discoveryOdds, isUnidentified, itemOdds } from "./discoveries";

test("a line's types come most likely first with their share of the odds", () => {
  // with remove curse known, 80 is enchant armor or enchant weapon with a third added
  // enchant weapon is made 80 times in 1000 and enchant armor 63
  const [scroll] = discoveryOdds("Scrolls\n  scroll of remove curse (KIRJE)\n  scroll (ZELGO MER) {buy 80}", { charisma: 11, sucker: false });
  expect(scroll).toEqual({
    index: 2,
    text: "scroll (ZELGO MER)",
    types: [
      { name: "enchant weapon", share: 80 / 143, lean: "good", path: "#/items/scroll/enchant-weapon" },
      { name: "enchant armor", share: 63 / 143, lean: "good", path: "#/items/scroll/enchant-armor" },
    ],
    sell: null,
    leftOut: null,
  });
});

test("a price narrows a line to one type, which takes the whole share", () => {
  const [scroll] = discoveryOdds("  scroll (ZELGO MER) {buy 20}", { charisma: null, sucker: false });
  expect(scroll.types).toEqual([{ name: "identify", share: 1, lean: "good", path: "#/items/scroll/identify" }]);
});

test("the hero's Charisma and sucker pricing set which types a price fits", () => {
  // identify costs 20: Charisma 5 doubles it to 40, and a sucker at Charisma 11 pays 27
  const atFive = discoveryOdds("  scroll (ZELGO MER) {buy 40}", { charisma: 5, sucker: false });
  expect(atFive[0].types.map((type) => type.name)).toEqual(["identify"]);
  const asSucker = discoveryOdds("  scroll (ZELGO MER) {buy 27}", { charisma: 11, sucker: true });
  expect(asSucker[0].types.map((type) => type.name)).toEqual(["identify"]);
});

test("a price that was left out is reported beside the line's sell prices", () => {
  const [scroll] = discoveryOdds("  scroll (ZELGO MER) {buy 20 sell 3}", { charisma: null, sucker: false });
  expect(scroll.leftOut).toBe("noSell");
  expect(scroll.sell).toEqual({ min: 3, max: 3 });
});

test("a line whose lowest sell price fits no type keeps its highest", () => {
  // identify costs 20 and sells for 10
  const [scroll] = discoveryOdds("  scroll (ZELGO MER) {buy 20 sell 3-10}", { charisma: null, sucker: false });
  expect(scroll.leftOut).toBe("lowSell");
  expect(scroll.sell).toEqual({ min: 3, max: 10 });
});

test("identified lines and lines with no price are left out", () => {
  const odds = discoveryOdds("  scroll of light (KIRJE) {buy 50}\n  scroll (FOOBIE BLETCH)\n  scroll (ZELGO MER) {buy 20}", { charisma: null, sucker: false });
  expect(odds.map((line) => line.text)).toEqual(["scroll (ZELGO MER)"]);
  expect(odds[0].index).toBe(2);
});

test("a type the game never makes at random has no share", () => {
  const [amulet] = discoveryOdds("  amulet (Amulet of Yendor) {buy 30000}", { charisma: 11, sucker: false });
  expect(amulet.types).toEqual([{ name: "Amulet of Yendor", share: null, lean: "good", path: "#/items/amulet/amulet-of-yendor" }]);
});

test("an inventory line is unidentified when more than one type has its look", () => {
  expect(isUnidentified("an uncursed scroll labeled ZELGO MER")).toBe(true);
  expect(isUnidentified("an uncursed scroll of light")).toBe(false);
});

test("an item's types come most likely first with their share, base price and note", () => {
  // with remove curse known, 80 is enchant armor or enchant weapon with a third added
  const list = "Scrolls\n  scroll of remove curse (KIRJE)\n  scroll (ZELGO MER) {buy 80 sell 30}";
  const odds = itemOdds("2 uncursed scrolls labeled ZELGO MER", list, { charisma: 11, sucker: false });
  expect(odds?.types.map((type) => [type.name, type.share, type.cost, type.path])).toEqual([
    ["enchant weapon", 80 / 143, 60, "#/items/scroll/enchant-weapon"],
    ["enchant armor", 63 / 143, 80, "#/items/scroll/enchant-armor"],
  ]);
  expect(odds?.types[0].lean).toBe("good");
  expect(odds?.types[0].note).toBe("Adds 1 to the enchantment of the weapon you are wielding.");
  expect(odds?.buy).toEqual({ min: 80, max: 80 });
  expect(odds?.sell).toEqual({ min: 30, max: 30 });
  expect(odds?.leftOut).toBeNull();
});

test("an item with no price has odds and no prices", () => {
  const odds = itemOdds("a circular amulet", "", { charisma: 11, sucker: false });
  expect(odds?.types).toHaveLength(11);
  expect(odds?.buy).toBeNull();
  expect(odds?.sell).toBeNull();
});

test("a line that is not an unidentified item has no odds", () => {
  expect(itemOdds("an uncursed scroll of light", "", { charisma: 11, sucker: false })).toBeNull();
});

test("an identified type that fits the item's price is ruled out, named by the look it has in this game", () => {
  // create monster, taming, amnesia and earth cost 200 and sell for 100
  // THARR is gold detection's look in the data
  const list = "Scrolls\n  scroll of taming (THARR)\n  scroll (ABRA KA DABRA) {sell 100}";
  const odds = itemOdds("a scroll labeled ABRA KA DABRA {sell 100}", list, { charisma: 11, sucker: false });
  expect(odds?.types.map((type) => type.name)).toEqual(["create monster", "amnesia", "earth"]);
  expect(odds?.ruledOut.map((type) => [type.name, type.cost, type.owner])).toEqual([["taming", 200, "scroll labeled THARR"]]);
});

test("a type another line's price pins down is ruled out, named by that line's look", () => {
  // only identify costs 20
  const list = "  scroll (ZELGO MER) {buy 20}\n  scroll (KIRJE)";
  const odds = itemOdds("a scroll labeled KIRJE", list, { charisma: 11, sucker: false });
  expect(odds?.ruledOut.map((type) => [type.name, type.owner])).toEqual([["identify", "scroll labeled ZELGO MER"]]);
});

test("an identified type that doesn't fit the item's price is not ruled out", () => {
  const list = "Scrolls\n  scroll of identify (THARR)\n  scroll (ABRA KA DABRA) {sell 100}";
  const odds = itemOdds("a scroll labeled ABRA KA DABRA", list, { charisma: 11, sucker: false });
  expect(odds?.ruledOut).toEqual([]);
});

test("an item with no price has every identified type of its kind ruled out", () => {
  const list = "Potions\n  potion of healing (pink)\n  potion of sickness (milky)";
  const odds = itemOdds("a bubbly potion", list, { charisma: 11, sucker: false });
  expect(odds?.ruledOut.map((type) => [type.name, type.owner])).toEqual([
    ["healing", "pink potion"],
    ["sickness", "milky potion"],
  ]);
});

test("the types of a fixed look are never ruled out", () => {
  const odds = itemOdds("a bag", "  bag of holding (bag)\n  bag", { charisma: 11, sucker: false });
  expect(odds?.ruledOut).toEqual([]);
});
