import { expect, test } from "vitest";
import { messageScore } from "./message-score";

test("words typed from the middle of a message find it", () => {
  expect(messageScore("makes you feel mediocre", "Ulch! This makes you feel mediocre!")).toBeGreaterThan(0);
  expect(messageScore("makes you feel wonderful", "Ulch! This makes you feel mediocre!")).toBe(0);
});

test("a line with the game's own noun in it fits the message that leaves the noun open", () => {
  expect(messageScore("your long sword glows blue for a moment.", "Your (weapon) glows blue for a moment.")).toBeGreaterThan(0);
  expect(messageScore("your long sword glows black for a moment.", "Your (weapon) glows blue for a moment.")).toBe(0);
});

test("a message with fewer than three fixed words is not matched as a printed line", () => {
  expect(messageScore("you see your gloves vanish in a puff", "Your (gloves) vanish!")).toBe(0);
});

test("the message that is the whole query beats a shorter message whose words the query holds", () => {
  const extraHealing = messageScore("you feel much better.", "You feel much better.");
  const healing = messageScore("you feel much better.", "You feel better.");
  expect(extraHealing).toBeGreaterThan(healing);
  expect(healing).toBeGreaterThan(0);
});

test("a word from a list of what the game may fill in finds the message", () => {
  expect(messageScore("you feel wise!", "You feel (smart, wise, agile, tough or charismatic)!")).toBeGreaterThan(0);
});

test("a query with no letters or digits fits no message it is not part of", () => {
  expect(messageScore("<>", "You feel better.")).toBe(0);
});
