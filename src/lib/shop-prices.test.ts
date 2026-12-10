import { expect, test } from "vitest";
import { buyPrice, charismaBand, sellPrice } from "./shop-prices";

test("an average Charisma buys at the base price", () => {
  expect(buyPrice(100, { cha: 11, sucker: false })).toBe(100);
});

test("the one-in-four markup adds a third", () => {
  expect(buyPrice(100, { cha: 11, sucker: false, surcharge: true })).toBe(133);
});

test("a tourist pays a third more, and the markup stacks on it", () => {
  expect(buyPrice(100, { cha: 11, sucker: true })).toBe(133);
  expect(buyPrice(100, { cha: 11, sucker: true, surcharge: true })).toBe(178);
});

test("Charisma moves the buy price by band", () => {
  expect(buyPrice(300, { cha: 5, sucker: false })).toBe(600);
  expect(buyPrice(300, { cha: 7, sucker: false })).toBe(450);
  expect(buyPrice(300, { cha: 10, sucker: false })).toBe(400);
  expect(buyPrice(300, { cha: 16, sucker: false })).toBe(225);
  expect(buyPrice(300, { cha: 18, sucker: false })).toBe(200);
  expect(buyPrice(300, { cha: 19, sucker: false })).toBe(150);
});

test("an item with no base price is charged as if it cost 5", () => {
  expect(buyPrice(0, { cha: 11, sucker: false })).toBe(5);
});

test("a shopkeeper offers half, a third to a tourist", () => {
  expect(sellPrice(100, { sucker: false })).toBe(50);
  expect(sellPrice(100, { sucker: true })).toBe(33);
});

test("an underpaying shopkeeper offers a quarter less", () => {
  expect(sellPrice(100, { sucker: false, lowball: true })).toBe(38);
});

test("selling never rounds a priced item down to nothing", () => {
  expect(sellPrice(1, { sucker: false })).toBe(1);
  expect(sellPrice(0, { sucker: false })).toBe(0);
});

test("a Charisma falls in the band that holds it", () => {
  expect(charismaBand(3)).toBe(5);
  expect(charismaBand(6)).toBe(7);
  expect(charismaBand(13)).toBe(11);
  expect(charismaBand(17)).toBe(16);
  expect(charismaBand(18)).toBe(18);
  expect(charismaBand(25)).toBe(19);
});
