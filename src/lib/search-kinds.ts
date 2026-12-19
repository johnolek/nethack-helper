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
  /** The names the empty search box shows */
  examples: string;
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

const CLASS_EXAMPLES: Record<string, string> = {
  weapon: "long sword, elven dagger, silver saber",
  armor: "speed boots, cloak of magic resistance, gray dragon scales",
  ring: "free action, conflict, slow digestion",
  amulet: "life saving, reflection, strangulation",
  tool: "magic lamp, bag of holding, unicorn horn",
  food: "lembas wafer, tripe ration, fortune cookie",
  potion: "healing, gain level, sleeping",
  scroll: "enchant armor, genocide, remove curse",
  spellbook: "force bolt, identify, magic missile",
  wand: "digging, sleep, wishing",
  gem: "emerald, luckstone, worthless glass",
};

export const ALL_KINDS: SearchKind = {
  key: "",
  glyph: "*",
  color: "gray",
  title: "All",
  word: "",
  shortWord: "",
  examples: "floating eye, teleportation, #enhance, Sokoban",
};

export const SEARCH_KINDS: SearchKind[] = [
  ALL_KINDS,
  ...ITEM_CLASSES.map((info) => ({ ...info, word: CLASS_WORDS[info.key][0], shortWord: CLASS_WORDS[info.key][1], symbol: info.glyph, examples: CLASS_EXAMPLES[info.key] })),
  { key: "monster", glyph: "d", color: "red", title: "Monsters", word: "monsters", shortWord: "m", examples: "floating eye, soldier ant, cockatrice" },
  { key: "role", glyph: "@", color: "white", title: "Roles", word: "roles", shortWord: "ro", examples: "Valkyrie, Wizard, Samurai" },
  { key: "command", glyph: "#", color: "gray", title: "Commands", word: "commands", shortWord: "c", examples: "#enhance, #pray, #kick" },
  { key: "wiki", glyph: "w", color: "cyan", title: "NetHackWiki", word: "wiki", shortWord: "wi", examples: "Luck, Elbereth, Price identification" },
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
