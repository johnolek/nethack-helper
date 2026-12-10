import { expect, test } from "vitest";
import { openSections, pinnedHeading } from "./pinned-headings";

test("a line holds nothing until a heading of its level reaches it", () => {
  const line = { level: 2, top: 5, bottom: 30 };
  const places = [{ level: 2, top: 6 }];
  expect(pinnedHeading(places, line)).toBeUndefined();
});

test("a line holds the heading whose top edge has reached it", () => {
  const line = { level: 2, top: 5, bottom: 30 };
  const places = [{ level: 2, top: 5 }];
  expect(pinnedHeading(places, line)).toBe(places[0]);
});

test("a line holds the last heading to reach it", () => {
  const line = { level: 2, top: 5, bottom: 30 };
  const places = [
    { level: 2, top: -900 },
    { level: 2, top: -200 },
    { level: 2, top: 400 },
  ];
  expect(pinnedHeading(places, line)).toBe(places[1]);
});

test("the h2 line empties while the next h2 passes it", () => {
  const line = { level: 2, top: 5, bottom: 30 };
  const places = [
    { level: 2, top: -900 },
    { level: 2, top: 30 },
  ];
  expect(pinnedHeading(places, line)).toBeUndefined();
});

test("the h2 line keeps its heading while an h3 passes it", () => {
  const line = { level: 2, top: 5, bottom: 30 };
  const places = [
    { level: 2, top: -900 },
    { level: 3, top: 20 },
  ];
  expect(pinnedHeading(places, line)).toBe(places[0]);
});

test("the h3 line holds the h3 that has reached it", () => {
  const line = { level: 3, top: 32, bottom: 56 };
  const places = [
    { level: 2, top: -900 },
    { level: 3, top: 32 },
  ];
  expect(pinnedHeading(places, line)).toBe(places[1]);
});

test("the h3 line empties while the next h3 passes it", () => {
  const line = { level: 3, top: 32, bottom: 56 };
  const places = [
    { level: 2, top: -900 },
    { level: 3, top: -300 },
    { level: 3, top: 56 },
  ];
  expect(pinnedHeading(places, line)).toBeUndefined();
});

test("the h3 line is empty under an h2 whose first h3 has not reached it", () => {
  const line = { level: 3, top: 32, bottom: 56 };
  const places = [
    { level: 2, top: -900 },
    { level: 3, top: -300 },
    { level: 2, top: -100 },
    { level: 3, top: 500 },
  ];
  expect(pinnedHeading(places, line)).toBeUndefined();
});

test("no section is open above the first heading", () => {
  expect(openSections([])).toEqual([]);
});

test("an h3 opens a section inside its h2", () => {
  expect(openSections([2, 3])).toEqual([2, 3]);
});

test("an h3 ends the h3 before it", () => {
  expect(openSections([2, 3, 3])).toEqual([2, 3]);
});

test("an h2 ends the h2 and the h3 before it", () => {
  expect(openSections([2, 3, 2])).toEqual([2]);
});
