import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { stubScriptGlobals } from "./stub-script-globals";

beforeEach(() => {
  stubScriptGlobals();
});

afterEach(() => vi.unstubAllGlobals());

const LIST = [
  "Discoveries, by order of discovery within each class",
  " ",
  "Potions",
  "  potion of healing (pink potion)",
  "  murky potion called heal",
  "* potion of water (clear potion)",
  "Scrolls",
  "  scroll of identify (labeled FOOBIE BLETCH)",
];

test("a line shows when it holds the typed text in any letter case", async () => {
  const { shownLines } = await import("./discoveries-filter");
  expect(shownLines(LIST, "HEAL")).toEqual([true, true, true, true, true, false, false, false]);
});

test("a heading shows only while a line under it does", async () => {
  const { shownLines } = await import("./discoveries-filter");
  expect(shownLines(LIST, "identify")).toEqual([true, true, false, false, false, false, true, true]);
  expect(shownLines(LIST, "potion")).toEqual([true, true, true, true, true, true, false, false]);
});

test("the rows Analyze items wrote under a line count as its text", async () => {
  const { shownLines } = await import("./discoveries-filter");
  const analyzed = ["Discoveries, by order of discovery within each class", " ", "Potions", "  murky potionsleeping  60%"];
  expect(shownLines(analyzed, "sleep")).toEqual([true, true, true, true]);
});

test("an empty box shows every line", async () => {
  const { shownLines } = await import("./discoveries-filter");
  expect(shownLines(LIST, "").every((shown) => shown)).toBe(true);
});
