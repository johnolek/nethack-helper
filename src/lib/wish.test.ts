import { expect, test } from "vitest";
import { isListedItem, OBJECTS, type Item } from "./objects";
import { WISH_PRESET_GROUPS } from "../data/wish-presets";
import { wishNotes, wishOdds, wishText, type Wish } from "./wish";

function item(id: string): Item {
  return OBJECTS.filter(isListedItem).find((listed) => listed.id === id)!;
}

function plainWish(id: string): Wish {
  return { item: item(id), quantity: 1, buc: null, enchantment: null, proofed: false, greased: false, poisoned: false };
}

test("a wish with nothing chosen is the item's full name", () => {
  expect(wishText(plainWish("SCR_CHARGING"))).toBe("scroll of charging");
  expect(wishNotes(plainWish("SCR_CHARGING"))).toEqual([]);
});

test("the words come in the order the game prints them", () => {
  const wish: Wish = { item: item("ARROW"), quantity: 15, buc: "blessed", enchantment: 2, proofed: true, greased: true, poisoned: true };
  expect(wishText(wish)).toBe("15 blessed greased poisoned rustproof +2 arrow");
  expect(wishNotes(wish).map((note) => note.part)).toEqual(["15", "blessed", "greased", "poisoned", "rustproof", "+2"]);
});

test("the erosion word is the one the game prints for the item's material", () => {
  expect(wishText({ ...plainWish("GRAY_DRAGON_SCALE_MAIL"), proofed: true })).toBe("rotproof gray dragon scale mail");
  expect(wishText({ ...plainWish("ELVEN_CLOAK"), proofed: true })).toBe("fireproof elven cloak");
  expect(wishText({ ...plainWish("CRYSTAL_PLATE_MAIL"), proofed: true })).toBe("tempered crystal plate mail");
  expect(wishText({ ...plainWish("CRYSKNIFE"), proofed: true })).toBe("fixed crysknife");
});

test("up to 20 missiles are granted", () => {
  const notes = wishNotes({ ...plainWish("DART"), quantity: 20 });
  expect(notes).toEqual([{ part: "20", outcome: "granted", text: "Up to 20 are given every time." }]);
});

test("a count of 6 or more of an item with no exemption is capped", () => {
  const notes = wishNotes({ ...plainWish("SCR_CHARGING"), quantity: 6 });
  expect(notes[0].outcome).toBe("capped");
});

test("a count of 3 is given when a d6 rolls above it", () => {
  const notes = wishNotes({ ...plainWish("SCR_CHARGING"), quantity: 3 });
  expect(notes[0].outcome).toBe("rolled");
  expect(notes[0].text).toContain("That happens 3 times in 6.");
});

test("+3 is given when a d5 rolls 3 or more", () => {
  const notes = wishNotes({ ...plainWish("LONG_SWORD"), enchantment: 3 });
  expect(notes[0].outcome).toBe("rolled");
  expect(notes[0].text).toContain("That happens 3 times in 5.");
});

test("+6 is capped", () => {
  const notes = wishNotes({ ...plainWish("LONG_SWORD"), enchantment: 6 });
  expect(notes[0].outcome).toBe("capped");
});

test("an enchantment on an item with none is ignored and left out of the text", () => {
  const wish = { ...plainWish("POT_HEALING"), enchantment: 3 };
  expect(wishText(wish)).toBe("potion of healing");
  expect(wishNotes(wish)).toEqual([
    { part: "+3", outcome: "ignored", text: "Potion of healing has no enchantment. The number is left out." },
  ]);
});

test("erosion protection on mithril is ignored and left out of the text", () => {
  const wish = { ...plainWish("ELVEN_MITHRIL_COAT"), proofed: true };
  expect(wishText(wish)).toBe("elven mithril-coat");
  expect(wishNotes(wish)[0].outcome).toBe("ignored");
});

test("a count on an item that does not stack is ignored and left out of the text", () => {
  const wish = { ...plainWish("LONG_SWORD"), quantity: 2 };
  expect(wishText(wish)).toBe("long sword");
  expect(wishNotes(wish)[0].outcome).toBe("ignored");
});

test("a magic lamp is replaced", () => {
  const notes = wishNotes(plainWish("MAGIC_LAMP"));
  expect(notes).toEqual([{ part: "magic lamp", outcome: "replaced", text: "The game gives an oil lamp instead." }]);
});

test("a wand's charges are rolled by how it is aimed", () => {
  expect(wishNotes(plainWish("WAN_DIGGING"))[0].text).toContain("4 to 8 charges");
  expect(wishNotes(plainWish("WAN_CREATE_MONSTER"))[0].text).toContain("11 to 15 charges");
});

test("a wand of wishing comes with no charges", () => {
  expect(wishNotes(plainWish("WAN_WISHING"))[0].outcome).toBe("capped");
});

test("a +2 wish comes out as typed 80% of the time and a +3 wish 60%", () => {
  expect(wishOdds({ ...plainWish("LONG_SWORD"), enchantment: 2 })).toBe(80);
  expect(wishOdds({ ...plainWish("LONG_SWORD"), enchantment: 3 })).toBe(60);
  expect(wishOdds({ ...plainWish("LONG_SWORD"), enchantment: 6 })).toBe(0);
});

test("the count and the enchantment are rolled separately", () => {
  expect(wishOdds({ ...plainWish("SCR_CHARGING"), quantity: 2 })).toBe(67);
  expect(wishOdds({ ...plainWish("DAGGER"), quantity: 2, enchantment: 2 })).toBe(53);
  expect(wishOdds({ ...plainWish("ARROW"), quantity: 20 })).toBe(100);
});

test("a wish with nothing rolled always comes out as typed", () => {
  expect(wishOdds({ ...plainWish("BAG_OF_HOLDING"), buc: "blessed", greased: true })).toBe(100);
});

test("every preset names an item in the data", () => {
  const presets = WISH_PRESET_GROUPS.flatMap((group) => group.presets);
  const missing = presets.filter((preset) => !item(preset.itemId));
  expect(missing).toEqual([]);
});
