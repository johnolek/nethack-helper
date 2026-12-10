export function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** One decimal below 10%, none from 10% up */
export function percent(value: number): string {
  return value >= 10 ? `${Math.round(value)}%` : `${Math.round(value * 10) / 10}%`;
}

/** "a", "a and b", "a, b and c" */
export function listWithAnd(words: string[]): string {
  if (words.length < 2) return words.join("");
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

export function oneLine(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}
