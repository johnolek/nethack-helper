import { expect, test } from "vitest";
import { bucParts, listWithAnd, percent, slug } from "./text";

test("a slug keeps letters and digits and joins the rest with dashes", () => {
  expect(slug("Mines' End")).toBe("mines-end");
  expect(slug("  The Wizard of Yendor ")).toBe("the-wizard-of-yendor");
});

test("a percentage below 10 keeps one decimal", () => {
  expect(percent(3.14159)).toBe("3.1%");
  expect(percent(18.2)).toBe("18%");
});

test("a list ends in and", () => {
  expect(listWithAnd(["human"])).toBe("human");
  expect(listWithAnd(["human", "elf"])).toBe("human and elf");
  expect(listWithAnd(["human", "elf", "orc"])).toBe("human, elf and orc");
});

test("blessed and cursed are cut out as words of their own", () => {
  expect(bucParts("A blessed potion heals 12 HP and a cursed one 4.")).toEqual([
    { text: "A " },
    { text: "blessed", buc: "blessed" },
    { text: " potion heals 12 HP and a " },
    { text: "cursed", buc: "cursed" },
    { text: " one 4." },
  ]);
  expect(bucParts("Cursed, it has no effect.")).toEqual([{ text: "Cursed", buc: "cursed" }, { text: ", it has no effect." }]);
});

test("uncursed is cut out as a word of its own", () => {
  expect(bucParts("An uncursed scroll does it 20% of the time.")).toEqual([{ text: "An " }, { text: "uncursed", buc: "uncursed" }, { text: " scroll does it 20% of the time." }]);
});

test("not cursed, non-cursed and non-blessed are none of the three", () => {
  expect(bucParts("A potion that is not cursed cures blindness.")).toEqual([{ text: "A potion that is " }, { text: "not cursed" }, { text: " cures blindness." }]);
  expect(bucParts("Non-cursed: cures blindness.")).toEqual([{ text: "Non-cursed" }, { text: ": cures blindness." }]);
  expect(bucParts("Read, non-blessed")).toEqual([{ text: "Read, " }, { text: "non-blessed" }]);
});
