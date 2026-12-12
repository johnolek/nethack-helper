import { expect, test } from "vitest";
import { carryingCapacity } from "./carrying-capacity";

test("capacity is 25 for each point of Strength and Constitution, plus 50", () => {
  expect(carryingCapacity({ strength: "10", constitution: 15, levitating: false })).toBe(675);
  expect(carryingCapacity({ strength: "18", constitution: 18, levitating: false })).toBe(950);
});

test("Strength past 18 counts as 19 to 21 until it reaches 22", () => {
  expect(carryingCapacity({ strength: "18/01", constitution: 10, levitating: false })).toBe(775);
  expect(carryingCapacity({ strength: "18/31", constitution: 10, levitating: false })).toBe(775);
  expect(carryingCapacity({ strength: "18/32", constitution: 10, levitating: false })).toBe(800);
  expect(carryingCapacity({ strength: "18/82", constitution: 10, levitating: false })).toBe(825);
  expect(carryingCapacity({ strength: "18/**", constitution: 10, levitating: false })).toBe(825);
  expect(carryingCapacity({ strength: "19", constitution: 10, levitating: false })).toBe(825);
  expect(carryingCapacity({ strength: "22", constitution: 10, levitating: false })).toBe(850);
});

test("capacity stops at 1000, which a levitating hero always has", () => {
  expect(carryingCapacity({ strength: "25", constitution: 18, levitating: false })).toBe(1000);
  expect(carryingCapacity({ strength: "10", constitution: 10, levitating: true })).toBe(1000);
});
