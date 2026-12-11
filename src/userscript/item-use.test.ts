import { expect, test } from "vitest";
import { itemMessages } from "../lib/item-tells";
import { isListedItem, OBJECTS } from "../lib/objects";
import { usesStarted } from "./item-use";

test("the game's question for a command starts that command's uses, whatever the answer", () => {
  expect(usesStarted("What do you want to drink?", "f")).toEqual(["Drink", "Drink or vapors"]);
  expect(usesStarted("What do you want to read?", "Enter")).toEqual(["Read"]);
  expect(usesStarted("What do you want to write with?", null)).toEqual(["Engrave"]);
  expect(usesStarted("What do you want to drop?", "d")).toEqual(["Drop in a sink"]);
  expect(usesStarted("What would you like to drop?", "Enter")).toEqual(["Drop in a sink"]);
  expect(usesStarted("What do you want to put on?", "e")).toEqual(["Put on"]);
  expect(usesStarted("What do you want to wear?", "b")).toEqual(["Put on"]);
  expect(usesStarted("What do you want to zap?", "c")).toEqual(["Zap", "Zap a monster", "Zap upward", "Zap yourself"]);
  expect(usesStarted("What do you want to throw?", "g")).toEqual(["Vapors", "Drink or vapors"]);
});

test("an entry of the item menu starts the uses of its letter's command", () => {
  expect(usesStarted("Do what with the potion of water?", "q")).toEqual(["Drink", "Drink or vapors"]);
  expect(usesStarted("Do what with the potion of water?", "t")).toEqual(["Vapors", "Drink or vapors"]);
  expect(usesStarted("Do what with the scroll of gold detection?", "r")).toEqual(["Read"]);
  expect(usesStarted("Do what with the wand of fire?", "E")).toEqual(["Engrave"]);
  expect(usesStarted("Do what with the wand of fire?", "z")).toEqual(["Zap", "Zap a monster", "Zap upward", "Zap yourself"]);
  expect(usesStarted("Do what with the ring of poison resistance?", "P")).toEqual(["Put on"]);
  expect(usesStarted("Do what with the ring of poison resistance?", "d")).toEqual(["Drop in a sink"]);
});

test("an answer that uses no item starts nothing", () => {
  expect(usesStarted("Do what with the wand of fire?", "w")).toBeNull();
  expect(usesStarted("Do what with the wand of fire?", "Shift")).toBeNull();
  expect(usesStarted("Do what with the wand of fire?", null)).toBeNull();
  expect(usesStarted("What do you want to burn into the doorway here?", "q")).toBeNull();
  expect(usesStarted("In what direction?", "z")).toBeNull();
  expect(usesStarted("Drop what type of items?", "d")).toBeNull();
  expect(usesStarted("What do you want to eat?", "q")).toBeNull();
});

test("every use in the item data is one some command starts", () => {
  const started = [
    usesStarted("What do you want to drink?", null),
    usesStarted("What do you want to read?", null),
    usesStarted("What do you want to write with?", null),
    usesStarted("What do you want to drop?", null),
    usesStarted("What do you want to put on?", null),
    usesStarted("What do you want to zap?", null),
    usesStarted("What do you want to throw?", null),
  ].flat();
  const uses = OBJECTS.filter(isListedItem).flatMap((object) => itemMessages(object).map((message) => message.use));
  const neverStarted = [...new Set(uses)].filter((use) => !started.includes(use));
  expect(neverStarted).toEqual([]);
});
