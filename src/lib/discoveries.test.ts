import { expect, test } from "vitest";
import { leanOf, quoteText, readDiscoveries } from "./discoveries";
import { itemsOf } from "./objects";

const TERMS = { cha: 11, sucker: false };

function candidateNames(text: string): string[][] {
  return readDiscoveries(text, TERMS).candidates.map((candidates) => candidates.types.map((item) => item.name));
}

test("a scroll bought for 20 can only be identify", () => {
  expect(candidateNames("  scroll (ZELGO MER) {buy 20}")).toEqual([["identify"]]);
});

test("an identified type is taken away from the lines that could be it", () => {
  // enchant armor and remove curse cost 80, and the markup brings enchant weapon from 60 to 80
  const names = candidateNames("  scroll of remove curse (KIRJE)\n  scroll (ZELGO MER) {buy 80}");
  expect(names).toEqual([["enchant armor", "enchant weapon"]]);
});

test("a line with one answer left takes it from the other lines", () => {
  // no scroll costs 7, so the second line could be any scroll until the first line claims identify
  const [sure, open] = candidateNames("  scroll (ZELGO MER) {buy 20}\n  scroll (KIRJE) {buy 7}");
  expect(sure).toEqual(["identify"]);
  expect(open).toContain("light");
  expect(open).not.toContain("identify");
});

test("your own name for a type and the heading lines are skipped", () => {
  const reading = readDiscoveries("Scrolls\n  scroll called cheap (ZELGO MER) {buy 20}\n  what is this", TERMS);
  expect(reading.candidates[0].line.text).toBe("scroll called cheap (ZELGO MER)");
  expect(reading.unread.map((line) => line.text)).toEqual(["what is this"]);
});

test("a sell price that fits nothing is left out and said so", () => {
  const [candidates] = readDiscoveries("  scroll (ZELGO MER) {buy 20 sell 3}", TERMS).candidates;
  expect(candidates.types.map((item) => item.name)).toEqual(["identify"]);
  expect(candidates.leftOut).toBe("noSell");
});

test("an identified item priced off the formula is reported", () => {
  // identify sells for 20, or 27 with the markup
  const reading = readDiscoveries("  scroll of identify (KIRJE) {buy 33}", TERMS);
  expect(reading.misfits.map((line) => `${line.text} {${quoteText(line)}}`)).toEqual(["scroll of identify (KIRJE) {buy 33}"]);
});

test("an unlisted magical type leans good, a listed one as listed", () => {
  const scrolls = itemsOf("scroll");
  const lean = (name: string) => leanOf(scrolls.find((scroll) => scroll.name === name)!);
  expect(lean("enchant armor")).toBe("good");
  expect(lean("amnesia")).toBe("bad");
  expect(lean("light")).toBe("neutral");
});
