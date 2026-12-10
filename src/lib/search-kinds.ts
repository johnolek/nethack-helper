// What the search can be narrowed to, and the prefixes that pick one
import { ITEM_CLASSES } from "./objects";

export interface SearchKind {
  /** "" searches everything */
  key: string;
  glyph: string;
  color: string;
  title: string;
  /** The word that picks this kind when typed before a colon */
  word: string;
  /** The least of the word that picks it */
  shortWord: string;
  /** An item class's symbol, which picks the class when typed first */
  symbol?: string;
}

const CLASS_WORDS: Record<string, [word: string, shortWord: string]> = {
  weapon: ["weapons", "we"],
  armor: ["armor", "ar"],
  ring: ["rings", "ri"],
  amulet: ["amulets", "am"],
  tool: ["tools", "t"],
  food: ["food", "f"],
  potion: ["potions", "p"],
  scroll: ["scrolls", "sc"],
  spellbook: ["spellbooks", "sp"],
  wand: ["wands", "wa"],
  gem: ["gems", "g"],
};

export const ALL_KINDS: SearchKind = { key: "", glyph: "*", color: "gray", title: "All", word: "", shortWord: "" };

export const SEARCH_KINDS: SearchKind[] = [
  ALL_KINDS,
  ...ITEM_CLASSES.map((info) => ({ ...info, word: CLASS_WORDS[info.key][0], shortWord: CLASS_WORDS[info.key][1], symbol: info.glyph })),
  { key: "monster", glyph: "d", color: "red", title: "Monsters", word: "monsters", shortWord: "m" },
  { key: "role", glyph: "@", color: "white", title: "Roles", word: "roles", shortWord: "ro" },
  { key: "command", glyph: "#", color: "gray", title: "Commands", word: "commands", shortWord: "c" },
];

export function searchKind(key: string): SearchKind {
  return SEARCH_KINDS.find((kind) => kind.key === key) ?? ALL_KINDS;
}

export interface PrefixedSearch {
  kind: SearchKind;
  /** How many characters of the text the prefix took */
  length: number;
}

// A phone keyboard types a curly quote for the amulet's "
const CURLY_QUOTES = /^[“”]/;

/** The kind a prefix at the start of the text picks: "/" or "wa:" for wands. Null when the text starts with neither */
export function prefixedSearch(text: string): PrefixedSearch | null {
  const first = text.slice(0, 1).replace(CURLY_QUOTES, '"');
  const bySymbol = SEARCH_KINDS.find((kind) => kind.symbol === first);
  if (bySymbol) return { kind: bySymbol, length: 1 };
  const typed = /^([a-z]+):/i.exec(text);
  if (!typed) return null;
  const typedWord = typed[1].toLowerCase();
  const byWord = SEARCH_KINDS.find((kind) => kind.word.startsWith(typedWord) && typedWord.startsWith(kind.shortWord));
  if (!byWord) return null;
  return { kind: byWord, length: typed[0].length };
}

/** Whether a search narrowed to this kind lists a result of that kind */
export function kindLists(kindKey: string, resultKind: string): boolean {
  return !kindKey || kindKey === resultKind;
}
