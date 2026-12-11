// The site's calculators and pictures. The Tools page, the menu and the search all read this list.
export interface Tool {
  title: string;
  /** The map symbol shown beside the title, and its color */
  glyph: string;
  color: string;
  /** What you give the tool and what it tells you */
  summary: string;
  /** The tool's address after "#/" */
  path?: string;
  /** Another site, in place of a page */
  href?: string;
  /** Words a search for the tool may use in place of its title */
  keywords: string[];
}

export const SOKOBAN_TRAINER: Tool = {
  title: "Sokoban trainer",
  glyph: "0",
  color: "white",
  summary: "Play the eight Sokoban levels outside a game. It opens another site.",
  href: "https://nethack-sokoban.inimical.dev/",
  keywords: ["practice"],
};

export const TOOLS: Tool[] = [
  {
    title: "Price calculator",
    glyph: "$",
    color: "yellow",
    summary: "Enter an item's class and the price a shopkeeper asks or offers. It lists the items that price fits.",
    path: "identify/price",
    keywords: ["price", "cost"],
  },
  {
    title: "Discoveries",
    glyph: "\\",
    color: "yellow",
    summary: "Paste the discoveries list from \\. It lists what each unidentified item can be.",
    path: "identify/discoveries",
    keywords: ["discovered", "paste"],
  },
  {
    title: "Wish builder",
    glyph: "/",
    color: "cyan",
    summary: "Pick the item you want. It shows what to type for the wish.",
    path: "guide/magic/wishes",
    keywords: ["wish", "wishes"],
  },
  {
    title: "Potion mixer",
    glyph: "!",
    color: "blue",
    summary: "Pick the potions you have. It lists what dipping one into another makes.",
    path: "items/potion/mixing-potions",
    keywords: ["mix", "mixing", "alchemy"],
  },
  {
    title: "Monsters on a level",
    glyph: "d",
    color: "red",
    summary: "Enter your experience level and the dungeon level. It lists the odds of each monster the game can create there.",
    path: "guide/monsters/what-spawns-on-a-level",
    keywords: ["spawn", "spawns", "appear", "appears"],
  },
  {
    title: "Dungeon map",
    glyph: ">",
    color: "white",
    summary: "It shows which levels each branch and special level can be on.",
    path: "guide/dungeon/top-to-bottom",
    keywords: ["map", "branches"],
  },
  {
    title: "Spellbook backfire odds",
    glyph: "+",
    color: "magenta",
    summary: "Enter your Intelligence and experience level. It shows the chance an uncursed spellbook of each level backfires.",
    path: "identify/spellbook/can-i-read-it",
    keywords: ["backfire"],
  },
  SOKOBAN_TRAINER,
];

export function toolHref(tool: Tool): string {
  return tool.href ?? `#/${tool.path}`;
}
