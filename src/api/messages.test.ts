import { expect, test } from "vitest";
import { itemsPrinting } from "./messages";

function names(line: string): string[] {
  return itemsPrinting(line).map((printing) => printing.name);
}

function labels(line: string): string[] {
  return itemsPrinting(line).map((printing) => printing.label);
}

test("a line comes with the item that prints it, how, and the item's address", () => {
  expect(itemsPrinting("Your hands begin to glow red.")).toEqual([
    { name: "scroll of confuse monster", path: "#/items/scroll/confuse-monster", label: "Read", use: "Read", what: null },
  ]);
});

test("every item that prints the line is listed", () => {
  expect(itemsPrinting("You feel self-knowledgeable...")).toEqual([
    { name: "potion of enlightenment", path: "#/items/potion/enlightenment", label: "Drink", use: "Drink", what: null },
    { name: "wand of enlightenment", path: "#/items/wand/enlightenment", label: "Engrave", use: "Engrave", what: "You get the enlightenment screen." },
  ]);
  expect(names("The bugs on the floor stop moving!")).toEqual(["wand of sleep", "wand of death"]);
  expect(names("The bugs on the ground stop moving!")).toEqual(["wand of sleep", "wand of death"]);
});

test("an item that prints the line in two ways is listed for each", () => {
  const water = itemsPrinting("This burns like acid!").filter((printing) => printing.name === "potion of water");
  expect(water.map((printing) => printing.label)).toEqual(["Drink, blessed, while chaotic, undead or a demon", "Drink, cursed, while lawful"]);
});

test("the use comes without what else is true", () => {
  const water = itemsPrinting("This burns like acid!").filter((printing) => printing.name === "potion of water");
  expect(water.map((printing) => printing.use)).toEqual(["Drink", "Drink"]);
  expect(itemsPrinting("The sink glows black for a moment.").map((printing) => printing.use)).toEqual(["Drop in a sink"]);
  expect(itemsPrinting("You yawn.").map((printing) => printing.use)).toEqual(["Drink or vapors"]);
  expect(itemsPrinting("You shudder in dread.").map((printing) => printing.use)).toEqual(["Zap yourself"]);
});

test("the line is taken as the game prints it", () => {
  expect(names("Huh, What?  Where am I?")).toEqual(["potion of confusion"]);
  expect(names("Your quarterstaff glows blue for a moment.")).toEqual(["scroll of enchant weapon"]);
  expect(labels("Your quarterstaff glows blue for a while.")).toEqual(["Read, blessed"]);
  expect(names("Your leather gloves glow silver for a moment.")).toEqual(["scroll of enchant armor"]);
  expect(names("You feel wise!")).toEqual(["potion of gain ability"]);
  expect(names("(But in fact it was mildly stale slime mold.)")).toEqual(["potion of sickness"]);
});

test("a ring dropped in a sink is told by the sink's line", () => {
  expect(itemsPrinting("The sink glows silver for a moment.")).toEqual([
    { name: "ring of protection", path: "#/items/ring/protection", label: "Drop in a sink", use: "Drop in a sink", what: null },
  ]);
  expect(labels("The sink glows black for a moment.")).toEqual(["Drop in a sink, with a negative ring"]);
  expect(names("The sink transforms into an altar!")).toEqual(["ring of polymorph"]);
});

test("a line with a part filled in is the message closest to it", () => {
  expect(names("This tastes like water.")).toEqual(["potion of water"]);
  expect(names("This tastes like slime mold.")).toEqual(["potion of see invisible", "potion of fruit juice"]);
  expect(labels("Your cloak violently glows silver for a moment.")).toEqual(["Read, with a piece too high to gain"]);
});

test("a line that only shares words with a message has no items", () => {
  expect(itemsPrinting("You feel hungry!")).toEqual([]);
  expect(itemsPrinting("You feel strange.")).toEqual([]);
  expect(itemsPrinting("Your amulet vanishes!")).toEqual([]);
  expect(itemsPrinting("The newt vanishes!")).toEqual([]);
  expect(itemsPrinting("You feel self-knowledgeable... The feeling subsides.")).toEqual([]);
  expect(itemsPrinting("")).toEqual([]);
});

test("the line the most items print is the beginner's", () => {
  expect(names("You have a strange feeling for a moment, then it passes.")).toEqual([
    "potion of monster detection",
    "potion of object detection",
    "scroll of enchant armor",
    "scroll of destroy armor",
    "scroll of enchant weapon",
    "scroll of gold detection",
    "scroll of food detection",
  ]);
});

test("one monster sent in by a cursed scroll of genocide is read as well as several", () => {
  expect(names("Sent in some newts.")).toEqual(["scroll of genocide"]);
  expect(names("Sent in a newt.")).toEqual(["scroll of genocide"]);
});

test("a wand of striking's hit ends in a period or an exclamation mark", () => {
  expect(names("The wand hits the jackal!")).toEqual(["wand of striking"]);
  expect(names("The wand hits the jackal.")).toEqual(["wand of striking"]);
});

test("the cloud question is read with and without the scroll's name in it", () => {
  expect(names("Where do you want to center the cloud?")).toEqual(["scroll of stinking cloud"]);
  expect(names("Where do you want to center the stinking cloud?")).toEqual(["scroll of stinking cloud"]);
});

test("only a boulder's hit is a scroll of earth", () => {
  expect(names("You are hit by a boulder!")).toEqual(["scroll of earth"]);
  expect(names("You are hit by a dagger!")).toEqual([]);
});
