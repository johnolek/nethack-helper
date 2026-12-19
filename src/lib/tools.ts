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

const SPELLBOOK_BACKFIRE_ODDS: Tool = {
  title: "Spellbook backfire odds",
  glyph: "+",
  color: "magenta",
  summary: "Will this spellbook backfire?",
  path: "identify/spellbook/before-you-use-it",
  keywords: ["backfire"],
};

export const MENU_TOOLS: Tool[] = [
  {
    title: "Price identification",
    glyph: "$",
    color: "yellow",
    summary: "A shopkeeper named a price. What is the item?",
    path: "identify/price",
    keywords: ["price", "cost"],
  },
  {
    title: "Discoveries ID",
    glyph: "\\",
    color: "yellow",
    summary: "What is each item on my discoveries list?",
    path: "identify/discoveries",
    keywords: ["discovered", "paste"],
  },
  {
    title: "Wish builder",
    glyph: "/",
    color: "cyan",
    summary: "What do I type to get the wish I want?",
    path: "tools/wish-builder",
    keywords: ["wish", "wishes"],
  },
  {
    title: "Potion mixer",
    glyph: "!",
    color: "blue",
    summary: "What can I make from the potions I have?",
    path: "tools/potion-mixer",
    keywords: ["mix", "mixing", "alchemy"],
  },
  {
    title: "Monsters on a level",
    glyph: "d",
    color: "red",
    summary: "What can be created here?",
    path: "tools/monsters-on-a-level",
    keywords: ["spawn", "spawns", "appear", "appears"],
  },
  {
    title: "Intrinsics",
    glyph: "%",
    color: "green",
    summary: "What gives each intrinsic?",
    path: "tools/intrinsics",
    keywords: ["intrinsic", "resistance", "resistances"],
  },
  {
    title: "Dungeon map",
    glyph: ">",
    color: "white",
    summary: "Where is each branch?",
    path: "tools/dungeon-map",
    keywords: ["map", "branches"],
  },
  {
    title: "Sokoban trainer",
    glyph: "0",
    color: "white",
    summary: "Practice the Sokoban levels on another site.",
    href: "https://nethack-sokoban.inimical.dev/",
    keywords: ["practice"],
  },
];

export const TOOLS: Tool[] = [...MENU_TOOLS, SPELLBOOK_BACKFIRE_ODDS];

export function isToolPath(path: string): boolean {
  return TOOLS.some((tool) => tool.path === path);
}

export function toolHref(tool: Tool): string {
  return tool.href ?? `#/${tool.path}`;
}
