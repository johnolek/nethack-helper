// @vitest-environment happy-dom
import { expect, test } from "vitest";
import { search } from "./search";
import { wikiHref } from "./sources";

test("a wiki title is found and links to its wiki page", () => {
  const results = search("luck");
  const luck = results.find((result) => result.kind === "wiki" && result.title === "Luck");
  expect(luck?.href).toBe(wikiHref("Luck"));
});

test("a site monster comes before the wiki page of the same name", () => {
  const results = search("floating eye");
  const titles = results.map((result) => `${result.kind}: ${result.title}`);
  const monsterIndex = titles.indexOf("monster: floating eye");
  const wikiIndex = titles.indexOf("wiki: Floating eye");
  expect(monsterIndex).toBeGreaterThanOrEqual(0);
  expect(wikiIndex).toBeGreaterThan(monsterIndex);
});

test("a search narrowed to another kind lists no wiki page", () => {
  const results = search("floating eye", "monster");
  const kinds = results.map((result) => result.kind);
  expect(kinds).toContain("monster");
  expect(kinds).not.toContain("wiki");
});

test("a search of everything lists a few wiki pages, and a search of the wiki lists more", () => {
  const wikiPagesIn = (kindKey: string) => search("sword", kindKey).filter((result) => result.kind === "wiki").length;
  expect(wikiPagesIn("")).toBe(8);
  expect(wikiPagesIn("wiki")).toBeGreaterThan(8);
});
