import { expect, test } from "vitest";
import { corpsesIn, monsterNamesIn } from "./names";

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

test("what a look line says the map symbol can be names no monster", () => {
  expect(written("d        a dog or other canine (fox) [seen: normal vision, infravision]")).toEqual(["fox"]);
  expect(written("f        a cat or other feline (tame kitten) [seen: normal vision, infravision]")).toEqual(["kitten"]);
  expect(written("d        a dog or other canine (peaceful jackal)")).toEqual(["jackal"]);
  expect(written("@        a human or elf (human wizard called tester)")).toEqual(["wizard"]);
  expect(written("~        a long worm tail (tail of a long worm)")).toEqual(["long worm"]);
  expect(written("R        a rust monster or disenchanter (invisible disenchanter) [seen: see invisible]")).toEqual(["disenchanter"]);
});

test("a look from the map's menu has only the monster", () => {
  expect(paths("tame kitten")).toEqual(["#/monster/kitten"]);
  expect(paths("peaceful jackal")).toEqual(["#/monster/jackal"]);
  expect(paths("tame kitten called Tom, leashed to you")).toEqual(["#/monster/kitten"]);
});

test("the name the player gave is not a monster", () => {
  expect(written("tame kitten called newt")).toEqual(["kitten"]);
  expect(written("f        a cat or other feline (tame kitten called newt) [seen: normal vision, infravision]")).toEqual(["kitten"]);
  expect(written("f        a cat or other feline (tame kitten called newt, trapped in a bear trap)")).toEqual(["kitten"]);
  expect(written("You see here a newt corpse named jackal.")).toEqual(["newt"]);
});

test("a monster after the name the player gave is still found", () => {
  expect(written("The potion called foo misses the newt.")).toEqual(["newt"]);
  expect(written("The dagger named Sting misses the jackal.")).toEqual(["jackal"]);
});

function corpseNotes(text: string): string[] {
  return corpsesIn(text).map((corpse) => corpse.note);
}

test("a corpse in a message comes with where it sits, its monster's address and what eating it does", () => {
  expect(corpsesIn("You see here a newt corpse.")).toEqual([
    { start: 15, end: 26, path: "#/monster/newt", note: "Sometimes restores energy." },
  ]);
});

test("several corpses, a partly eaten one and one in the inventory are corpses", () => {
  expect(corpseNotes("You see here 2 lichen corpses.")).toEqual(["Never rots."]);
  expect(corpseNotes("You see here a partly eaten lichen corpse.")).toEqual(["Never rots."]);
  expect(corpseNotes("j - a floating eye corpse.")).toEqual(["Can give telepathy."]);
  expect(corpseNotes("This newt corpse tastes okay.")).toEqual(["Sometimes restores energy."]);
});

test("the corpse of a monster with a name of its own is written as belonging to it", () => {
  expect(corpsesIn("You see here Medusa's partly eaten corpse.")).toEqual([
    { start: 13, end: 41, path: "#/monster/medusa", note: "Eating it, or touching it bare-handed, turns you to stone." },
  ]);
  expect(corpseNotes("You see here the Oracle's corpse.")).toEqual(["Counts as cannibalism if it is your own race."]);
});

test("a monster beside a corpse is not one", () => {
  expect(corpseNotes("Your kitten eats a jackal corpse.")).toEqual(["No effect when eaten fresh."]);
  expect(corpseNotes("The newt bites!")).toEqual([]);
  expect(corpseNotes("You see here a tin of newt meat.")).toEqual([]);
});
