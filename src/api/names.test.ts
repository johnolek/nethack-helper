import { expect, test } from "vitest";
import { monsterNamesIn } from "./names";

function written(text: string): string[] {
  return monsterNamesIn(text).map((name) => text.slice(name.start, name.end));
}

function paths(text: string): string[] {
  return monsterNamesIn(text).map((name) => name.path);
}

test("each monster in a message comes with where it sits and its address", () => {
  expect(monsterNamesIn("The kitten misses the newt.")).toEqual([
    { start: 4, end: 10, path: "#/monster/kitten" },
    { start: 22, end: 26, path: "#/monster/newt" },
  ]);
});

test("the longest name wins", () => {
  expect(paths("You stop.  Your little dog is in the way.")).toEqual(["#/monster/little-dog"]);
  expect(paths("The Wizard of Yendor casts a spell.")).toEqual(["#/monster/wizard-of-yendor"]);
});

test("a plural is its monster", () => {
  expect(written("The killer bees sting!")).toEqual(["killer bees"]);
  expect(paths("The killer bees sting!")).toEqual(["#/monster/killer-bee"]);
});

test("a monster is found in its corpse's name", () => {
  expect(written("Your kitten eats a newt corpse.")).toEqual(["kitten", "newt"]);
});

test("a monster with a name per sex is found by either", () => {
  expect(paths("The gnome lord hits!")).toEqual(["#/monster/gnome-leader"]);
  expect(paths("The dwarf queen swings her mattock.")).toEqual(["#/monster/dwarf-ruler"]);
  expect(paths("The priestess of Anhur intones:")).toEqual(["#/monster/aligned-cleric"]);
});

test("names that page prose leaves plain are monsters in a message", () => {
  expect(paths("The dwarf swings her pick-axe.")).toEqual(["#/monster/dwarf"]);
  expect(paths("You hear the footsteps of a guard on patrol.")).toEqual(["#/monster/guard"]);
});

test("the hero's role and race are not monsters", () => {
  expect(paths("Hello tester, welcome to NetHack!  You are a neutral male human Wizard.")).toEqual([]);
  expect(paths("You are a lawful female dwarvish Valkyrie.")).toEqual([]);
});

test("a role's name in lower case is the monster", () => {
  expect(paths("The wizard casts a spell!")).toEqual(["#/monster/wizard"]);
});

test("a monster's name inside an item's name is left alone", () => {
  expect(paths("You see here a skeleton key.")).toEqual([]);
  expect(paths("You see here a red dragon scale mail.")).toEqual([]);
});

test("a name the game writes with a capital needs the capital", () => {
  expect(paths("Death reaches out with its deadly touch.")).toEqual(["#/monster/death"]);
  expect(paths("The death ray bounces!")).toEqual([]);
});

test("a spellbook's pages are not the Knight's page", () => {
  expect(paths("You turn the pages of the spellbook.")).toEqual([]);
});

test("a room of bees is not a giant", () => {
  expect(paths("You enter a giant beehive!")).toEqual([]);
});

test("being at Death's door is not meeting Death", () => {
  expect(paths("You are at Death's door.")).toEqual([]);
});
