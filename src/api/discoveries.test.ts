import { expect, test } from "vitest";
import { discoveryOdds } from "./discoveries";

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
