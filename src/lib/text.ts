export function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** "+2", "0" or "-1" */
export function signed(value: number): string {
  return value > 0 ? `+${value}` : `${value}`;
}

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** One decimal below 10%, none from 10% up */
export function percent(value: number): string {
  return value >= 10 ? `${Math.round(value)}%` : `${Math.round(value * 10) / 10}%`;
}

/** "60%" for 3 chances in 5 */
export function percentOf(chances: number, rolls: number): string {
  return percent((100 * chances) / rolls);
}

function listJoined(words: string[], conjunction: string): string {
  if (words.length < 2) return words.join("");
  return `${words.slice(0, -1).join(", ")} ${conjunction} ${words[words.length - 1]}`;
}

/** "a", "a and b", "a, b and c" */
export function listWithAnd(words: string[]): string {
  return listJoined(words, "and");
}

/** "a", "a or b", "a, b or c" */
export function listWithOr(words: string[]): string {
  return listJoined(words, "or");
}

export function oneLine(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

export interface BucPart {
  text: string;
  /** Set when the part is the word "blessed" or "cursed" */
  buc?: "blessed" | "cursed";
}

/** The text cut at each "blessed" and "cursed". "Uncursed", "not cursed", "not blessed" and the "non-" forms stay part of the plain text. */
export function bucParts(text: string): BucPart[] {
  const pieces = text.split(/\b(non-cursed|non-blessed|not cursed|not blessed|blessed|uncursed|cursed)\b/i).filter((piece) => piece !== "");
  return pieces.map((piece) => {
    const word = piece.toLowerCase();
    return word === "blessed" || word === "cursed" ? { text: piece, buc: word } : { text: piece };
  });
}

/** The text cut at a word near the limit, ending in an ellipsis when cut */
export function shortened(text: string, limit: number): string {
  return text.length > limit ? `${text.slice(0, limit).replace(/\s+\S*$/, "")}…` : text;
}
