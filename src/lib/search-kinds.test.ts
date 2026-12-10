import { expect, test } from "vitest";
import { kindLists, prefixedSearch } from "./search-kinds";

function pickedKey(text: string): string | undefined {
  return prefixedSearch(text)?.kind.key;
}

test("an item class's symbol typed first picks the class", () => {
  expect(prefixedSearch("/sleep")).toMatchObject({ kind: { key: "wand" }, length: 1 });
  expect(pickedKey("*")).toBe("gem");
  expect(pickedKey('"life')).toBe("amulet");
});

test("a phone's curly quote picks amulets", () => {
  expect(pickedKey("“life")).toBe("amulet");
});

test("a letter and a colon pick a kind, in either case", () => {
  expect(prefixedSearch("m:orc")).toMatchObject({ kind: { key: "monster" }, length: 2 });
  expect(pickedKey("M:orc")).toBe("monster");
  expect(pickedKey("t:")).toBe("tool");
});

test("kinds that share a first letter take two letters", () => {
  expect(pickedKey("wa:")).toBe("wand");
  expect(pickedKey("we:")).toBe("weapon");
  expect(pickedKey("ar:")).toBe("armor");
  expect(pickedKey("am:")).toBe("amulet");
  expect(pickedKey("sc:")).toBe("scroll");
  expect(pickedKey("sp:")).toBe("spellbook");
  expect(pickedKey("ri:")).toBe("ring");
  expect(pickedKey("ro:")).toBe("role");
  expect(prefixedSearch("w:")).toBeNull();
  expect(prefixedSearch("a:")).toBeNull();
  expect(prefixedSearch("s:")).toBeNull();
  expect(prefixedSearch("r:")).toBeNull();
  expect(prefixedSearch("weapons:dagger")).toMatchObject({ kind: { key: "weapon" }, length: 8 });
});

test("text with no prefix picks nothing", () => {
  expect(prefixedSearch("#enhance")).toBeNull();
  expect(prefixedSearch("orc")).toBeNull();
  expect(prefixedSearch("x:orc")).toBeNull();
  expect(prefixedSearch("wax:")).toBeNull();
  expect(prefixedSearch("sleep /")).toBeNull();
});

test("a kind lists its own results", () => {
  expect(kindLists("", "message")).toBe(true);
  expect(kindLists("wand", "wand")).toBe(true);
  expect(kindLists("wand", "message")).toBe(false);
});
