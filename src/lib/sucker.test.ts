import { expect, test } from "vitest";
import { chargedAsSucker } from "./sucker";

test("a Tourist is charged more below level 15", () => {
  expect(chargedAsSucker({ role: "Tourist", level: 14, worn: [] })).toBe(true);
  expect(chargedAsSucker({ role: "tourist", level: 15, worn: [] })).toBe(false);
  expect(chargedAsSucker({ role: "wizard", level: 1, worn: [] })).toBe(false);
});

test("a Tourist whose level is not known is not charged more", () => {
  expect(chargedAsSucker({ role: "tourist", level: null, worn: [] })).toBe(false);
});

test("a worn dunce cap is charged more, and a conical hat is not", () => {
  expect(chargedAsSucker({ role: "wizard", level: 1, worn: ["a cursed -1 dunce cap (being worn)"] })).toBe(true);
  expect(chargedAsSucker({ role: "wizard", level: 1, worn: ["an uncursed +0 conical hat (being worn)"] })).toBe(false);
});

test("a shirt is charged more until body armor or a cloak covers it", () => {
  const shirt = "an uncursed +0 Hawaiian shirt (being worn)";
  expect(chargedAsSucker({ role: "wizard", level: 1, worn: [shirt] })).toBe(true);
  expect(chargedAsSucker({ role: "wizard", level: 1, worn: ["a T-shirt (being worn)", "an uncursed +0 pair of leather gloves (being worn)"] })).toBe(true);
  expect(chargedAsSucker({ role: "wizard", level: 1, worn: [shirt, "an uncursed +0 crystal plate mail (being worn)"] })).toBe(false);
  expect(chargedAsSucker({ role: "wizard", level: 1, worn: [shirt, "an uncursed +0 opera cloak (being worn)"] })).toBe(false);
});

test("the name the player gave an item is not read as armor", () => {
  const worn = ["an uncursed +0 Hawaiian shirt (being worn)", "an uncursed ring named robe (on left hand)"];
  expect(chargedAsSucker({ role: "wizard", level: 1, worn })).toBe(true);
});

test("a cloak or body armor whose type the player has named still covers a shirt", () => {
  const shirt = "an uncursed +0 Hawaiian shirt (being worn)";
  expect(chargedAsSucker({ role: "wizard", level: 1, worn: [shirt, "an uncursed +0 cloak called foo (being worn)"] })).toBe(false);
  expect(chargedAsSucker({ role: "wizard", level: 1, worn: [shirt, "an apron called foo (being worn)"] })).toBe(false);
  expect(chargedAsSucker({ role: "wizard", level: 1, worn: [shirt, "a +0 mail called foo (being worn)"] })).toBe(false);
  expect(chargedAsSucker({ role: "wizard", level: 1, worn: [shirt, "an uncursed +0 hat called cloak (being worn)"] })).toBe(true);
});
