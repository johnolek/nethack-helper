import { expect, test } from "vitest";
import { leanOf, quoteText, readDiscoveries, type Reading } from "./discoveries";
import { itemsOf } from "./objects";

function candidateNames(text: string): string[][] {
  return readDiscoveries(text, false).candidates.map((candidates) => candidates.types.map((item) => item.name));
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
  const reading = readDiscoveries("Scrolls\n  scroll called cheap (ZELGO MER) {buy 20}\n  what is this", false);
  expect(reading.candidates[0].line.text).toBe("scroll called cheap (ZELGO MER)");
  expect(reading.unread.map((line) => line.text)).toEqual(["what is this"]);
});

test("a line remembers where it sits in the list", () => {
  const reading = readDiscoveries("Scrolls\n  scroll of light (KIRJE)\n\n  scroll (ZELGO MER) {buy 20}", false);
  expect(reading.known[0].index).toBe(1);
  expect(reading.candidates[0].line.index).toBe(3);
});

test("a given Charisma is used in place of the one the identified lines point to", () => {
  // light costs 50, and its 75 here points to Charisma 6 to 7
  const list = "  scroll of light (KIRJE) {buy 75}\n  scroll (ZELGO MER) {buy 40}";
  // Charisma 5 doubles a price, and only identify costs 20
  const reading = readDiscoveries(list, false, 5);
  expect(reading.candidates[0].types.map((item) => item.name)).toEqual(["identify"]);
  expect(reading.candidates[0].leftOut).toBe(null);
  expect(reading.evidence).toEqual([]);
  expect(reading.fitting).toEqual([{ cha: 5, sucker: false }]);
});

test("a sell price that fits nothing is left out and said so", () => {
  const [candidates] = readDiscoveries("  scroll (ZELGO MER) {buy 20 sell 3}", false).candidates;
  expect(candidates.types.map((item) => item.name)).toEqual(["identify"]);
  expect(candidates.leftOut).toBe("noSell");
});

test("an identified item priced off the formula is reported", () => {
  // no Charisma brings identify from 20 to 33
  const reading = readDiscoveries("  scroll of identify (KIRJE) {buy 33}", false);
  expect(reading.misfits.map((line) => `${line.text} {${quoteText(line)}}`)).toEqual(["scroll of identify (KIRJE) {buy 33}"]);
});

function fittingCharismas(reading: Reading): number[] {
  return reading.fitting.map((terms) => terms.cha);
}

test("one identified line settles the Charisma band", () => {
  // identify costs 20, and only Charisma 6 to 7 adds half
  const reading = readDiscoveries("  scroll of identify (KIRJE) {buy 30}", false);
  expect(fittingCharismas(reading)).toEqual([7]);
  expect(reading.evidence.map((line) => line.text)).toEqual(["scroll of identify (KIRJE)"]);
});

test("a second identified line narrows the bands the first one left", () => {
  // 27 is identify with a third added, by Charisma 8 to 10 or by the markup at 11 to 15
  const one = readDiscoveries("  scroll of identify (KIRJE) {buy 27}", false);
  expect(fittingCharismas(one)).toEqual([10, 11]);
  // enchant weapon costs 60 and reaches 107 only with both thirds
  const two = readDiscoveries("  scroll of identify (KIRJE) {buy 27}\n  scroll of enchant weapon (ZELGO MER) {buy 107}", false);
  expect(fittingCharismas(two)).toEqual([10]);
});

test("with no identified buy price every band is kept", () => {
  const reading = readDiscoveries("  scroll of identify (KIRJE) {sell 10}\n  scroll (ZELGO MER) {buy 80}", false);
  expect(reading.evidence).toEqual([]);
  expect(fittingCharismas(reading)).toEqual([5, 7, 10, 11, 16, 18, 19]);
  expect(reading.misfits).toEqual([]);
});

test("an unidentified line is read at the band the identified lines settle", () => {
  // 40 is identify doubled, enchant weapon less a third, or enchant armor or remove curse halved
  expect(candidateNames("  scroll (ZELGO MER) {buy 40}")).toEqual([["enchant armor", "remove curse", "enchant weapon", "identify"]]);
  // light costs 50 and reaches 133 only at Charisma 5 or less, which doubles identify to 40
  expect(candidateNames("  scroll (ZELGO MER) {buy 40}\n  scroll of light (KIRJE) {buy 133}")).toEqual([["identify"]]);
});

test("identified lines that agree on no band are all reported, and every band is tried", () => {
  // identify at 30 is Charisma 6 to 7, where enchant weapon costs 90 or 120
  const reading = readDiscoveries("  scroll of identify (KIRJE) {buy 30}\n  scroll of enchant weapon (FOOBIE BLETCH) {buy 60}\n  scroll (ZELGO MER) {buy 300}", false);
  expect(reading.fitting).toEqual([]);
  expect(reading.misfits.map((line) => line.text)).toEqual(["scroll of identify (KIRJE)", "scroll of enchant weapon (FOOBIE BLETCH)"]);
  const names = reading.candidates[0].types.map((item) => item.name);
  expect(names).toContain("genocide");
  expect(names).toContain("charging");
});

test("an unlisted magical type leans good, a listed one as listed", () => {
  const scrolls = itemsOf("scroll");
  const lean = (name: string) => leanOf(scrolls.find((scroll) => scroll.name === name)!);
  expect(lean("enchant armor")).toBe("good");
  expect(lean("amnesia")).toBe("bad");
  expect(lean("light")).toBe("neutral");
});
