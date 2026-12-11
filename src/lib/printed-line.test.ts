import { expect, test } from "vitest";
import { closestPatterns, linePattern, type LinePattern } from "./printed-line";

function fits(message: string, line: string): boolean {
  return linePattern(message)!.line.test(line);
}

/** The messages whose patterns are the closest to the line */
function closest(line: string, messages: string[]): string[] {
  const byPattern = new Map<LinePattern, string>();
  for (const message of messages) byPattern.set(linePattern(message)!, message);
  return closestPatterns(line, [...byPattern.keys()]).map((pattern) => byPattern.get(pattern)!);
}

test("a message with no filled-in part fits only its own line", () => {
  expect(fits("You feel strong!", "You feel strong!")).toBe(true);
  expect(fits("You feel strong!", "You feel strong!  You must have been exercising.")).toBe(false);
  expect(fits("You feel strong!", "You feel stronger!")).toBe(false);
  expect(fits("This scroll seems to be blank.", "this scroll seems to be blank.")).toBe(false);
});

test("the game's two spaces after a sentence are the data's one", () => {
  expect(closest("Huh, What?  Where am I?", ["Huh, What? Where am I?"])).toEqual(["Huh, What? Where am I?"]);
});

test("a part in parentheses stands for whatever the game puts there", () => {
  expect(fits("Your (weapon) glows blue for a moment.", "Your quarterstaff glows blue for a moment.")).toBe(true);
  expect(fits("Your (weapon) glows blue for a moment.", "Your quarterstaff glows black for a moment.")).toBe(false);
  expect(fits("Your (weapon) glows blue for a moment.", "Your  glows blue for a moment.")).toBe(false);
  expect(fits("(The monster) seems to be moving slower.", "The newt seems to be moving slower.")).toBe(true);
});

test("a plural item takes the plural verb", () => {
  expect(fits("Your (armor) glows silver for a moment.", "Your gauntlets of power glow silver for a moment.")).toBe(true);
  expect(fits("Your (armor) is covered by a shimmering golden shield!", "Your boots are covered by a shimmering golden shield!")).toBe(true);
  expect(fits("Suddenly, (an item lying on the sink) vanishes from the sink!", "Suddenly, 2 daggers vanish from the sink!")).toBe(true);
});

test("the floor is whatever the hero stands on, and the ceiling whatever is overhead", () => {
  expect(fits("The bugs on the floor stop moving!", "The bugs on the ground stop moving!")).toBe(true);
  expect(fits("The engraving on the floor vanishes!", "The engraving on the doorway vanishes!")).toBe(true);
  expect(fits("The floor is riddled by bullet holes!", "The stairs is riddled by bullet holes!")).toBe(true);
  expect(fits("The ceiling rumbles above you!", "The shop's ceiling rumbles above you!")).toBe(true);
  expect(fits("The bugs on the floor stop moving!", "The bugs on the table stop moving!")).toBe(false);
});

test("a remark after the message is no part of the line", () => {
  expect(fits("The sink glows silver for a moment. (Black if the ring is negative.)", "The sink glows silver for a moment.")).toBe(true);
  expect(fits("You smell rotten slime molds. (Your fruit name, if you set one.)", "You smell rotten slime molds.")).toBe(true);
});

test("the parentheses the game prints stay", () => {
  const message = "(But in fact it was mildly stale (your fruit).)";
  expect(fits(message, "(But in fact it was mildly stale slime mold.)")).toBe(true);
  expect(fits(message, "But in fact it was mildly stale slime mold.")).toBe(false);
});

test("a part that lists what it can be takes nothing else", () => {
  const message = "You feel (smart, wise, agile, tough or charismatic)!";
  expect(fits(message, "You feel wise!")).toBe(true);
  expect(fits(message, "You feel charismatic!")).toBe(true);
  expect(fits(message, "You feel hungry!")).toBe(false);
  expect(fits("The sink transforms into (an opulent throne, an altar or a grave)!", "The sink transforms into an altar!")).toBe(true);
});

test("a message with too few words of its own has no pattern", () => {
  expect(linePattern("")).toBeNull();
  expect(linePattern("(The monster) vanishes!")).toBeNull();
  expect(linePattern("Your (gloves) vanish!")).not.toBeNull();
  expect(linePattern("Boing!")).not.toBeNull();
});

test("a message with no open part beats one with any", () => {
  const messages = ["This tastes like water.", "This tastes like (your fruit)."];
  expect(closest("This tastes like water.", messages)).toEqual(["This tastes like water."]);
  expect(closest("This tastes like slime mold.", messages)).toEqual(["This tastes like (your fruit)."]);
});

test("among open messages the one with more words of its own wins", () => {
  const messages = ["Your (weapon) glows blue for a while.", "Your (weapon) violently glows blue for a while."];
  expect(closest("Your dagger violently glows blue for a while.", messages)).toEqual(["Your (weapon) violently glows blue for a while."]);
  expect(closest("Your dagger glows blue for a while.", messages)).toEqual(["Your (weapon) glows blue for a while."]);
});

test("messages that read the same all fit", () => {
  const first = linePattern("Your (weapon) suddenly vibrates unexpectedly.")!;
  const second = linePattern("Your (armor) suddenly vibrates unexpectedly.")!;
  expect(closestPatterns("Your cloak suddenly vibrates unexpectedly.", [first, second])).toEqual([first, second]);
});

test("a line that fits nothing has no pattern", () => {
  expect(closest("You see here a lichen corpse.", ["You feel strong!", "This tastes like (your fruit)."])).toEqual([]);
});
