// The site's calculators and pictures
export interface Tool {
  title: string;
  /** The map symbol shown beside the title, and its color */
  glyph: string;
  color: string;
  /** The question the tool answers, in the player's words */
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
  summary: "Where can I practice the Sokoban levels outside a game?",
  href: "https://nethack-sokoban.inimical.dev/",
  keywords: ["practice"],
};

export const TOOLS: Tool[] = [
  {
    title: "Price calculator",
    glyph: "$",
    color: "yellow",
    summary: "A shopkeeper named a price. What is the item?",
    path: "identify/price",
    keywords: ["price", "cost"],
  },
  {
    title: "Discoveries",
    glyph: "\\",
    color: "yellow",
    summary: "What can each unidentified item on my discoveries list be?",
    path: "identify/discoveries",
    keywords: ["discovered", "paste"],
  },
  {
    title: "Wish builder",
    glyph: "/",
    color: "cyan",
    summary: "What do I type to get the wish I want?",
    path: "guide/magic/wishes",
    keywords: ["wish", "wishes"],
  },
  {
    title: "Potion mixer",
    glyph: "!",
    color: "blue",
    summary: "What can I make from the potions I have?",
    path: "items/potion/mixing-potions",
    keywords: ["mix", "mixing", "alchemy"],
  },
  {
    title: "Monsters on a level",
    glyph: "d",
    color: "red",
    summary: "Which monsters can the game create on this level?",
    path: "guide/monsters/monsters-created-on-a-level",
    keywords: ["spawn", "spawns", "appear", "appears"],
  },
  {
    title: "Dungeon map",
    glyph: ">",
    color: "white",
    summary: "Which levels can each branch and special level be on?",
    path: "guide/dungeon/top-to-bottom",
    keywords: ["map", "branches"],
  },
  {
    title: "Spellbook backfire chance",
    glyph: "+",
    color: "magenta",
    summary: "What is the chance this spellbook backfires when I read it?",
    path: "identify/spellbook/before-you-use-it",
    keywords: ["backfire"],
  },
  SOKOBAN_TRAINER,
];

export function toolHref(tool: Tool): string {
  return tool.href ?? `#/${tool.path}`;
}
