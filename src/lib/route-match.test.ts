import { expect, test } from "vitest";
import { matchRoute } from "./route-match";

const ROUTES = { home: "", monsters: "monsters", monster: "monster/:slug", items: "items/:tab?" };

test("the empty address is the start page", () => {
  expect(matchRoute(ROUTES, "")).toEqual({ name: "home", params: {}, section: null, base: "" });
});

test("a named part of the address becomes a parameter", () => {
  expect(matchRoute(ROUTES, "monster/floating-eye")).toEqual({ name: "monster", params: { slug: "floating-eye" }, section: null, base: "monster/floating-eye" });
});

test("one part past the pattern is the section to scroll to", () => {
  expect(matchRoute(ROUTES, "monsters/sym-ld")).toEqual({ name: "monsters", params: {}, section: "sym-ld", base: "monsters" });
});

test("an optional part may be left out", () => {
  expect(matchRoute(ROUTES, "items")).toEqual({ name: "items", params: {}, section: null, base: "items" });
  expect(matchRoute(ROUTES, "items/potion/healing")).toEqual({ name: "items", params: { tab: "potion" }, section: "healing", base: "items/potion" });
});

test("an address that fits no pattern matches nothing", () => {
  expect(matchRoute(ROUTES, "nowhere")).toBeNull();
  expect(matchRoute(ROUTES, "monster")).toBeNull();
  expect(matchRoute(ROUTES, "monster/a/b/c")).toBeNull();
});

test("a part with a malformed percent escape is taken as written", () => {
  expect(matchRoute(ROUTES, "monster/%")).toEqual({ name: "monster", params: { slug: "%" }, section: null, base: "monster/%" });
  expect(matchRoute(ROUTES, "monsters/%E0%A4%A")).toEqual({ name: "monsters", params: {}, section: "%E0%A4%A", base: "monsters" });
});
