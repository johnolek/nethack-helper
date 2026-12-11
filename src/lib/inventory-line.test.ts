import { expect, test } from "vitest";
import { itemCandidates, readInventoryLine } from "./inventory-line";

function typeNames(inventoryLine: string, listText: string, charisma: number | null = 11): string[] | null {
  const candidates = itemCandidates(inventoryLine, listText, false, charisma);
  return candidates ? candidates.types.map((item) => item.name) : null;
}

test("each class's unidentified name is turned into its name in the discoveries list", () => {
  expect(readInventoryLine("a scroll labeled ZELGO MER")?.listName).toBe("scroll (ZELGO MER)");
  expect(readInventoryLine("a bubbly potion")?.listName).toBe("potion (bubbly)");
  expect(readInventoryLine("an oak wand")?.listName).toBe("wand (oak)");
  expect(readInventoryLine("a jade ring")?.listName).toBe("ring (jade)");
  expect(readInventoryLine("a circular amulet")?.listName).toBe("amulet (circular)");
  expect(readInventoryLine("a mottled spellbook")?.listName).toBe("spellbook (mottled)");
  expect(readInventoryLine("a white gem")?.listName).toBe("white gem");
  expect(readInventoryLine("a gray stone")?.listName).toBe("gray stone");
  expect(readInventoryLine("a pair of combat boots")?.listName).toBe("pair of combat boots");
  expect(readInventoryLine("a plumed helmet")?.listName).toBe("plumed helmet");
  expect(readInventoryLine("a bag")?.listName).toBe("bag");
});

test("a stack's count and plural are read as one item", () => {
  expect(readInventoryLine("3 scrolls labeled KIRJE")?.listName).toBe("scroll (KIRJE)");
  expect(readInventoryLine("2 bubbly potions")?.listName).toBe("potion (bubbly)");
  expect(readInventoryLine("4 gray stones")?.listName).toBe("gray stone");
  expect(readInventoryLine("2 pairs of combat boots")?.listName).toBe("pair of combat boots");
});

test("what is known of the item's state, where it is worn and its own name are set aside", () => {
  expect(readInventoryLine("an uncursed scroll labeled ZELGO MER")?.listName).toBe("scroll (ZELGO MER)");
  expect(readInventoryLine("a cursed -1 pair of combat boots (being worn)")?.listName).toBe("pair of combat boots");
  expect(readInventoryLine("an uncursed very rusty +0 plumed helmet (being worn)")?.listName).toBe("plumed helmet");
  expect(readInventoryLine("a blessed greased jade ring (on left hand)")?.listName).toBe("ring (jade)");
  expect(readInventoryLine("an uncursed diluted bubbly potion")?.listName).toBe("potion (bubbly)");
  expect(readInventoryLine("an oak wand named zappy (0:5)")?.listName).toBe("wand (oak)");
  expect(readInventoryLine("an uncursed empty bag")?.listName).toBe("bag");
  expect(readInventoryLine("a bag containing 3 items")?.listName).toBe("bag");
  expect(readInventoryLine("2 bubbly potions (unpaid, 266 zorkmids)")?.listName).toBe("potion (bubbly)");
  expect(readInventoryLine("a partly used candle (lit)")?.listName).toBe("candle");
});

test("the prices the price_quotes option adds are kept apart from the name", () => {
  const item = readInventoryLine("a scroll labeled ZELGO MER (unpaid, 80 zorkmids) {buy 80 sell 40}");
  expect(item?.listName).toBe("scroll (ZELGO MER)");
  expect(item?.quote).toBe(" {buy 80 sell 40}");
});

test("the hero's name for a type hides the look of a potion and keeps the look of a bag", () => {
  expect(readInventoryLine("a potion called foo")).toEqual({ listName: null, class: "potion", called: "foo", quote: "" });
  expect(readInventoryLine("2 scrolls called 80 or so")).toEqual({ listName: null, class: "scroll", called: "80 or so", quote: "" });
  expect(readInventoryLine("a pair of boots called kick (being worn)")).toEqual({ listName: null, class: "armor", called: "kick", quote: "" });
  expect(readInventoryLine("a bag called maybe holding")).toEqual({ listName: "bag", class: "tool", called: "maybe holding", quote: "" });
});

test("identified items, items never seen and looks only one type has are not read", () => {
  expect(readInventoryLine("an uncursed scroll of light")).toBeNull();
  expect(readInventoryLine("a bag of holding")).toBeNull();
  expect(readInventoryLine("an oil lamp")).toBeNull();
  expect(readInventoryLine("a potion")).toBeNull();
  expect(readInventoryLine("a blessed +1 quarterstaff (weapon in hands)")).toBeNull();
  // only an elven dagger is a runed dagger
  expect(readInventoryLine("a runed dagger")).toBeNull();
  expect(readInventoryLine("an unlabeled scroll")).toBeNull();
});

test("an item with no price can be any type of its kind the list does not show as identified", () => {
  // 11 amulets share the shuffled looks
  const list = "Amulets\n  amulet of life saving (oval)\n  amulet (circular)";
  const names = typeNames("a circular amulet", list);
  expect(names).toHaveLength(10);
  expect(names).not.toContain("amulet of life saving");
});

test("an item missing from the list is still read", () => {
  expect(typeNames("a circular amulet", "")).toHaveLength(11);
});

test("the list's price for the item's line narrows its types", () => {
  expect(typeNames("an uncursed scroll labeled ZELGO MER", "  scroll (ZELGO MER) {buy 20}")).toEqual(["identify"]);
});

test("a price on the inventory line is used when the list has no line for the item", () => {
  expect(typeNames("a scroll labeled ZELGO MER {buy 20}", "")).toEqual(["identify"]);
});

test("another line that can only be one type takes that type away from the item", () => {
  expect(typeNames("a scroll labeled KIRJE", "  scroll (ZELGO MER) {buy 20}\n  scroll (KIRJE)")).not.toContain("identify");
});

test("an item the hero named is found in the list by that name", () => {
  const list = "  potion called foo (bubbly) {buy 20}\n  potion called bar (smoky)";
  const candidates = itemCandidates("a potion called foo", list, false, 11);
  expect(candidates?.line.text).toBe("potion called foo (bubbly)");
  expect(candidates?.line.buy).toEqual({ min: 20, max: 20 });
});

test("a name the hero gave to two types, or to none in the list, is not read", () => {
  expect(itemCandidates("a potion called foo", "  potion called foo (bubbly)\n  potion called foo (smoky)", false, 11)).toBeNull();
  expect(itemCandidates("a potion called foo", "", false, 11)).toBeNull();
});

test("a look with a line for each of two types is read without either line's price", () => {
  // a sack costs 2 and each of the other three bags 100
  const candidates = itemCandidates("a bag", "  bag {buy 2}\n  bag {buy 100}", false, 11);
  expect(candidates?.types.map((item) => item.name).sort()).toEqual(["bag of holding", "bag of tricks", "oilskin sack", "sack"]);
  expect(candidates?.line.buy).toBeNull();
});

test("a sidebar line with a sell price and no word for its curse state is read with that price", () => {
  const list = "Scrolls\n  scroll of identify (KIRJE)\n  scroll (ABRA KA DABRA) {sell 100}\n  scroll (ELBIB YLOH) {sell 50}\n  scroll (THARR) {sell 50}";
  expect(readInventoryLine("a scroll labeled ABRA KA DABRA {sell 100}")).toEqual({ listName: "scroll (ABRA KA DABRA)", class: "scroll", called: null, quote: " {sell 100}" });
  expect(readInventoryLine("a scroll of identify")).toBeNull();
  // a sale at half the base price: these four cost 200
  expect(typeNames("a scroll labeled ABRA KA DABRA {sell 100}", list)).toEqual(["create monster", "taming", "amnesia", "earth"]);
  // and these eight cost 100
  const costing100 = ["destroy armor", "confuse monster", "scare monster", "teleportation", "gold detection", "food detection", "magic mapping", "fire"];
  expect(typeNames("a scroll labeled ELBIB YLOH {sell 50}", list)).toEqual(costing100);
  expect(typeNames("a scroll labeled THARR {sell 50}", "")).toEqual(costing100);
});
