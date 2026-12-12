import { expect, test } from "vitest";
import { plural } from "./plural";

test("a name takes an s, and es after s, x, z, ch or sh", () => {
  expect(plural("dagger")).toBe("daggers");
  expect(plural("topaz")).toBe("topazes");
  expect(plural("jacinth")).toBe("jacinths");
});

test("a consonant and y turns into ies, and f after a vowel, l or r into ves", () => {
  expect(plural("ruby")).toBe("rubies");
  expect(plural("eucalyptus leaf")).toBe("eucalyptus leaves");
});

test("the part before of, labeled or called takes the plural", () => {
  expect(plural("potion of healing")).toBe("potions of healing");
  expect(plural("scroll labeled KIRJE")).toBe("scrolls labeled KIRJE");
  expect(plural("worthless piece of red glass")).toBe("worthless pieces of red glass");
  expect(plural("splash of acid venom")).toBe("splashes of acid venom");
});

test("the game's own exceptions are kept", () => {
  expect(plural("knife")).toBe("knives");
  expect(plural("crysknife")).toBe("crysknives");
  expect(plural("worm tooth")).toBe("worm teeth");
  expect(plural("ya")).toBe("ya");
  expect(plural("shuriken")).toBe("shuriken");
  expect(plural("pair of old gloves")).toBe("pair of old gloves");
});
