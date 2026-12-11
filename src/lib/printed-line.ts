// Tells whether a line the game printed is a message written in the item data
import { wordsOf } from "./message-score";

// A remark the data adds after a whole message: "The sink glows silver for a moment. (Black if the ring is negative.)"
const REMARK = /(?<=[.!?]) \([^()]*\)$/;

// A part the game fills in. Of "(But in fact it was mildly stale (your fruit).)" the game prints the outer pair.
const FILLED_IN = /\(([^()]*)\)/;

// A filled-in part that lists everything it can be: "(smart, wise, agile, tough or charismatic)"
const LIST_SEPARATOR = /, | or /;

// otense() in src/objnam.c drops the s when the item is plural: "Your gauntlets glow silver for a moment."
const PLURAL_VERBS: Record<string, string> = {
  is: "are",
  glows: "glow",
  vibrates: "vibrate",
  evaporates: "evaporate",
  looks: "look",
  vanishes: "vanish",
};
const SINGULAR_VERB = new RegExp(`\\b(?:${Object.keys(PLURAL_VERBS).join("|")})\\b`, "g");

// surface() and ceiling() in src/dungeon.c name what is under and over the hero's square:
// "The bugs on the ground stop moving!" in a corridor. The data writes the floor and ceiling of a room.
const PLACES: Record<string, string[]> = {
  floor: [
    "floor",
    "ground",
    "doorway",
    "stairs",
    "altar",
    "headstone",
    "fountain",
    "bridge",
    "ice",
    "wall",
    "air",
    "cloud",
    "air bubble",
    "bottom",
    "water",
    "lava",
    "maw",
    "husk",
  ],
  ceiling: [
    "ceiling",
    "vault's ceiling",
    "temple's ceiling",
    "shop's ceiling",
    "rock cavern",
    "sky",
    "water above",
    "flames above",
    "expanse above",
    "water's surface",
  ],
};
const ROOM_PLACE = new RegExp(`\\b(?:${Object.keys(PLACES).join("|")})\\b`, "g");

// "(The monster) vanishes!" has one word of its own, and the game prints "Your amulet vanishes!" at prayer.
// Every message with two is printed from one place in the source.
const FEWEST_FIXED_WORDS = 2;

export interface LinePattern {
  line: RegExp;
  /** A filled-in part can be any text */
  open: boolean;
  /** The words the message has outside its open parts */
  fixedWords: number;
}

/** The game puts two spaces after a sentence inside one message, and the data puts one */
function singleSpaced(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function escaped(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isList(filledIn: string): boolean {
  return filledIn.includes(" or ");
}

function eitherVerb(fixed: string): string {
  return fixed.replace(SINGULAR_VERB, (verb) => `(?:${verb}|${PLURAL_VERBS[verb]})`);
}

function anyPlace(fixed: string): string {
  return fixed.replace(ROOM_PLACE, (place) => `(?:${PLACES[place].join("|")})`);
}

function listPattern(filledIn: string): string {
  const choices = filledIn.split(LIST_SEPARATOR).map(escaped);
  return `(?:${choices.join("|")})`;
}

/** @param open A plural item can stand in the message, so its verbs take either form */
function fixedPattern(fixed: string, open: boolean): string {
  const anywhere = anyPlace(escaped(fixed));
  return open ? eitherVerb(anywhere) : anywhere;
}

/**
 * What the printed lines of a data message look like
 * @returns null for a message with no text, and for one with too few words of its own to tell a line by
 */
export function linePattern(message: string): LinePattern | null {
  const printed = singleSpaced(message).replace(REMARK, "");
  // split() puts the fixed text at the even places and the filled-in parts at the odd ones
  const parts = printed.split(FILLED_IN);
  const fixedParts = parts.filter((_, index) => index % 2 === 0);
  const filledInParts = parts.filter((_, index) => index % 2 === 1);
  const open = filledInParts.some((filledIn) => !isList(filledIn));
  const fixedWords = wordsOf(fixedParts.join(" ")).length;
  if (!fixedWords || (open && fixedWords < FEWEST_FIXED_WORDS)) return null;
  const sources = parts.map((part, index) => {
    if (index % 2 === 0) return fixedPattern(part, open);
    return isList(part) ? listPattern(part) : ".+?";
  });
  return { line: new RegExp(`^${sources.join("")}$`), open, fixedWords };
}

/** A pattern with no open part beats one with any. Among open ones, more words of the message's own win. */
function strictness(pattern: LinePattern): number {
  return pattern.open ? pattern.fixedWords : Infinity;
}

/**
 * The patterns the printed line fits, without those a stricter one beats:
 * "This tastes like water." is the water message and not "This tastes like (your fruit)."
 */
export function closestPatterns(line: string, patterns: LinePattern[]): LinePattern[] {
  const printed = singleSpaced(line);
  const fitting = patterns.filter((pattern) => pattern.line.test(printed));
  const strictest = Math.max(...fitting.map(strictness));
  return fitting.filter((pattern) => strictness(pattern) === strictest);
}
