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
  expect(bucParts("Heals 8 HP (blessed 12, cursed 4).")).toEqual([
    { text: "Heals 8 HP (" },
    { text: "blessed", buc: "blessed" },
    { text: " 12, " },
    { text: "cursed", buc: "cursed" },
    { text: " 4)." },
  ]);
  expect(bucParts("Cursed: no effect.")).toEqual([{ text: "Cursed", buc: "cursed" }, { text: ": no effect." }]);
});

test("uncursed, non-cursed and non-blessed are neither", () => {
  expect(bucParts("Uncursed: 1 in 5.")).toEqual([{ text: "Uncursed: 1 in 5." }]);
  expect(bucParts("Non-cursed: cures blindness.")).toEqual([{ text: "Non-cursed" }, { text: ": cures blindness." }]);
  expect(bucParts("Read, non-blessed")).toEqual([{ text: "Read, " }, { text: "non-blessed" }]);
});
