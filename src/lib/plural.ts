// The plural of an item's name, as makeplural() in src/objnam.c writes it

// The name before any of these takes the plural: "potions of healing", "scrolls labeled KIRJE"
const COMPOUND = / (?:of|labeled|called|named|versus|from|in|on|a la|with|de|du|au) /;
const SAME_IN_PLURAL = ["ya", "shuriken"];
const IRREGULAR_ENDINGS: [string, string][] = [
  ["knife", "knives"],
  ["staff", "staves"],
  ["tooth", "teeth"],
  ["foot", "feet"],
];

function pluralWord(name: string): string {
  if (SAME_IN_PLURAL.includes(name)) return name;
  for (const [ending, pluralEnding] of IRREGULAR_ENDINGS) {
    if (name.endsWith(ending)) return name.slice(0, -ending.length) + pluralEnding;
  }
  if (/[aeioulr]f$/.test(name)) return `${name.slice(0, -1)}ves`;
  if (/(?:[zxs]|[cs]h|ato)$/.test(name)) return `${name}es`;
  if (/[^aeiou]y$/.test(name)) return `${name.slice(0, -1)}ies`;
  return `${name}s`;
}

/** "daggers", "potions of healing", "rubies". A pair keeps its name: "pair of old gloves". */
export function plural(name: string): string {
  if (name.startsWith("pair of ")) return name;
  const compound = COMPOUND.exec(name);
  if (!compound) return pluralWord(name);
  return pluralWord(name.slice(0, compound.index)) + name.slice(compound.index);
}
