import { expect, test } from "vitest";
import { artifactByName, baseItem } from "./artifacts";
import { isListedItem, OBJECTS, type Item } from "./objects";
import { WISH_PRESET_GROUPS } from "../data/wish-presets";
import { percent } from "./text";
import { wishChance, wishNotes, wishText, type Wish } from "./wish";

function item(id: string): Item {
  return OBJECTS.filter(isListedItem).find((listed) => listed.id === id)!;
}

function plainWish(id: string): Wish {
  return { item: item(id), artifact: null, artifactsExisting: 0, quantity: 1, buc: null, enchantment: null, proofed: false, greased: false, poisoned: false };
}

function artifactWish(name: string, artifactsExisting: number): Wish {
  const artifact = artifactByName(name)!;
  return { item: baseItem(artifact), artifact, artifactsExisting, quantity: 1, buc: null, enchantment: null, proofed: false, greased: false, poisoned: false };
}

test("a wish with nothing chosen is the item's full name", () => {
  expect(wishText(plainWish("SCR_CHARGING"))).toBe("scroll of charging");
  expect(wishNotes(plainWish("SCR_CHARGING"))).toEqual([]);
});

test("the words come in the order the game prints them", () => {
  const wish: Wish = { item: item("ARROW"), artifact: null, artifactsExisting: 0, quantity: 15, buc: "blessed", enchantment: 2, proofed: true, greased: true, poisoned: true };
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
  expect(notes[0].text).toContain("That happens 50% of the time.");
});

test("+3 is given when a d5 rolls 3 or more", () => {
  const notes = wishNotes({ ...plainWish("LONG_SWORD"), enchantment: 3 });
  expect(notes[0].outcome).toBe("rolled");
  expect(notes[0].text).toContain("That happens 60% of the time.");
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

test("a wand of nothing's charges depend on the aim the game gave it", () => {
  const charges = wishNotes(plainWish("WAN_NOTHING"))[0].text;
  expect(charges).toContain("4 to 8");
  expect(charges).toContain("11 to 15");
});

test("a wand of wishing comes with no charges", () => {
  expect(wishNotes(plainWish("WAN_WISHING"))[0].outcome).toBe("capped");
});

test("a +2 wish comes out as typed 80% of the time and a +3 wish 60%", () => {
  expect(percent(wishChance({ ...plainWish("LONG_SWORD"), enchantment: 2 }))).toBe("80%");
  expect(percent(wishChance({ ...plainWish("LONG_SWORD"), enchantment: 3 }))).toBe("60%");
  expect(percent(wishChance({ ...plainWish("LONG_SWORD"), enchantment: 6 }))).toBe("0%");
});

test("the count and the enchantment are rolled separately", () => {
  expect(percent(wishChance({ ...plainWish("SCR_CHARGING"), quantity: 2 }))).toBe("67%");
  expect(percent(wishChance({ ...plainWish("DAGGER"), quantity: 2, enchantment: 2 }))).toBe("53%");
  expect(percent(wishChance({ ...plainWish("ARROW"), quantity: 20 }))).toBe("100%");
  expect(percent(wishChance({ ...plainWish("DAGGER"), quantity: 5, enchantment: 5 }))).toBe("3.3%");
});

test("a wish with nothing rolled always comes out as typed", () => {
  expect(percent(wishChance({ ...plainWish("BAG_OF_HOLDING"), buc: "blessed", greased: true }))).toBe("100%");
});

test("every preset names an item in the data", () => {
  const presets = WISH_PRESET_GROUPS.flatMap((group) => group.presets);
  const missing = presets.filter((preset) => !item(preset.itemId));
  expect(missing).toEqual([]);
});

test("a wish for an artifact names it where the item's name goes", () => {
  const wish: Wish = { ...artifactWish("Magicbane", 1), buc: "blessed", enchantment: 2, proofed: true };
  expect(wishText(wish)).toBe("blessed rustproof +2 Magicbane");
});

test("an artifact's name is typed without its The", () => {
  expect(wishText({ ...artifactWish("The Orb of Fate", 0), buc: "blessed" })).toBe("blessed Orb of Fate");
});

test("a wish for an artifact is never refused while the game would hold 2 or fewer", () => {
  expect(percent(wishChance(artifactWish("Magicbane", 0)))).toBe("100%");
  expect(percent(wishChance(artifactWish("Magicbane", 1)))).toBe("100%");
  const notes = wishNotes(artifactWish("Magicbane", 1));
  expect(notes[0].part).toBe("Magicbane");
  expect(notes[0].outcome).toBe("granted");
  expect(notes[0].text).toContain("The game rolls 0 to 1, the number of artifacts already made");
  expect(notes[0].text).toContain("That happens 0% of the time.");
});

test("a wish for an artifact is refused 33% of the time with 2 already made and 60% with 4", () => {
  expect(percent(wishChance(artifactWish("Magicbane", 2)))).toBe("67%");
  expect(percent(wishChance(artifactWish("Magicbane", 4)))).toBe("40%");
  const withTwo = wishNotes(artifactWish("Magicbane", 2));
  expect(withTwo[0].outcome).toBe("rolled");
  expect(withTwo[0].text).toContain("That happens 33% of the time.");
  const withFour = wishNotes(artifactWish("Magicbane", 4));
  expect(withFour[0].text).toContain("That happens 60% of the time.");
});

test("the artifact and the enchantment are rolled separately", () => {
  expect(percent(wishChance({ ...artifactWish("Magicbane", 2), enchantment: 2 }))).toBe("53%");
  expect(percent(wishChance({ ...artifactWish("Magicbane", 1), enchantment: 3 }))).toBe("60%");
});

test("an artifact's note says what the wish gives when the artifact already exists", () => {
  const notes = wishNotes(artifactWish("The Orb of Fate", 0));
  expect(notes[0].text).toContain("When the Orb of Fate is already in the game, the wish gives an ordinary crystal ball.");
});

test("a quest artifact's note names its role and the refusal of that role's wish", () => {
  const notes = wishNotes(artifactWish("The Orb of Fate", 0));
  expect(notes[0].text).toContain("This is the Valkyrie quest artifact. A wish for your own role's quest artifact is always refused.");
  expect(notes[0].text).toContain("Any role but Valkyrie is blasted when picking it up. A hero who is also not neutral cannot pick it up.");
  expect(wishNotes(artifactWish("Magicbane", 0))[0].text).not.toContain("quest artifact");
});

test("an artifact's note says who is blasted when picking it up", () => {
  expect(wishNotes(artifactWish("Grayswandir", 0))[0].text).toContain("A hero who is not lawful is blasted 25% of the time when picking it up.");
  expect(wishNotes(artifactWish("Stormbringer", 0))[0].text).toContain("A hero who is not chaotic is blasted when picking it up.");
  expect(wishNotes(artifactWish("Excalibur", 0))[0].text).toContain("Any role but Knight is blasted when picking it up.");
  expect(wishNotes(artifactWish("Frost Brand", 0))[0].text).not.toContain("blasted");
  expect(wishNotes(artifactWish("Sting", 0))[0].text).not.toContain("blasted");
});

test("every preset's artifact is in the data and is made from the preset's item", () => {
  const presets = WISH_PRESET_GROUPS.flatMap((group) => group.presets);
  const named = presets.filter((preset) => preset.artifactName);
  expect(named.map((preset) => preset.artifactName)).toEqual(["Grayswandir", "Magicbane", "The Eye of the Aethiopica", "The Orb of Fate", "The Master Key of Thievery"]);
  const missing = named.filter((preset) => artifactByName(preset.artifactName!)?.baseItemId !== preset.itemId);
  expect(missing).toEqual([]);
});
