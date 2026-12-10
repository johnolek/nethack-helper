import { expect, test } from "vitest";
import { listWithAnd, percent, slug } from "./text";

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
