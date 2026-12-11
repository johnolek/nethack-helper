import { expect, test } from "vitest";
import { defaultView, isDefaultView } from "./monster-view";

test("the view with nothing set shows every monster in the game's order", () => {
  expect(defaultView()).toEqual({ q: "", syms: [], show: "all", gift: "", attack: "", resists: "", sort: "game" });
  expect(isDefaultView(defaultView())).toBe(true);
});

test("a name, a symbol, a filter or a sort each make the view no longer the default", () => {
  expect(isDefaultView({ ...defaultView(), q: "ant" })).toBe(false);
  expect(isDefaultView({ ...defaultView(), syms: ["d"] })).toBe(false);
  expect(isDefaultView({ ...defaultView(), show: "food" })).toBe(false);
  expect(isDefaultView({ ...defaultView(), gift: "telepathy" })).toBe(false);
  expect(isDefaultView({ ...defaultView(), attack: "stoning" })).toBe(false);
  expect(isDefaultView({ ...defaultView(), resists: "fire" })).toBe(false);
  expect(isDefaultView({ ...defaultView(), sort: "level" })).toBe(false);
});
