// The site menu. It is lettered in order like an in-game menu, and pressing a letter opens that page.
import { ITEM_CLASSES } from "./objects";
import { ROLES, roleSlug } from "./roles";
import { MENU_TOOLS } from "./tools";

interface MenuEntry {
  title: string;
  /** The map symbol shown beside the title, and its color */
  glyph: string;
  color: string;
  /** The page's address after "#/" */
  path?: string;
  /** Another site, in place of a page */
  href?: string;
}

export interface MenuItem extends MenuEntry {
  key: string;
}

export interface MenuSection {
  title: string;
  items: MenuItem[];
}

const IDENTIFY_CLASSES = ["scroll", "potion", "ring", "wand", "spellbook", "amulet", "armor", "tool", "gem"];

export const IDENTIFY_TABS = [
  { key: "price", glyph: "$", color: "yellow", title: "Price identification" },
  { key: "discoveries", glyph: "\\", color: "yellow", title: "Discoveries ID" },
  ...IDENTIFY_CLASSES.map((itemClass) => ITEM_CLASSES.find((info) => info.key === itemClass)!),
];

export const ITEM_TABS = [{ key: "all", glyph: "*", color: "gray", title: "All" }, ...ITEM_CLASSES];

const KEYS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

const SECTIONS: { title: string; items: MenuEntry[] }[] = [
  {
    title: "Reference",
    items: [
      { path: "monsters", glyph: "d", color: "red", title: "Monsters" },
      { path: "items", glyph: ")", color: "cyan", title: "Items" },
      { path: "commands", glyph: "#", color: "gray", title: "Commands" },
      { path: "options", glyph: "O", color: "gray", title: "Options" },
    ],
  },
  { title: "Tools", items: [{ path: "identify", glyph: "?", color: "white", title: "Identify" }, ...MENU_TOOLS] },
  {
    title: "Guide",
    items: [
      { path: "guide/basics", glyph: "@", color: "white", title: "Basics" },
      { path: "guide/character", glyph: "@", color: "yellow", title: "Your character" },
      { path: "guide/races", glyph: "h", color: "red", title: "Races" },
      { path: "guide/combat", glyph: ")", color: "cyan", title: "Combat" },
      { path: "guide/magic", glyph: "+", color: "magenta", title: "Magic" },
      { path: "guide/survival", glyph: "_", color: "gray", title: "Survival" },
      { path: "guide/dungeon", glyph: ">", color: "white", title: "The dungeon" },
      { path: "guide/traps", glyph: "^", color: "magenta", title: "Traps" },
      { path: "guide/special-levels", glyph: "^", color: "magenta", title: "Special levels" },
      { path: "guide/endgame", glyph: '"', color: "magenta", title: "The endgame" },
      { path: "guide/monsters", glyph: "d", color: "red", title: "Monsters and pets" },
      { path: "guide/items", glyph: "(", color: "brown", title: "Items and shops" },
      { path: "guide/artifacts", glyph: ")", color: "yellow", title: "Artifacts" },
      { path: "guide/conducts", glyph: "#", color: "yellow", title: "Conducts" },
    ],
  },
  { title: "Roles", items: ROLES.map((role) => ({ path: `role/${roleSlug(role)}`, glyph: "@", color: "white", title: role.name })) },
];

let keyIndex = 0;
export const MENU: MenuSection[] = SECTIONS.map((section) => ({
  title: section.title,
  items: section.items.map((entry) => ({ ...entry, key: KEYS.charAt(keyIndex++) })),
}));

export function menuItemForKey(key: string): MenuItem | null {
  return MENU.flatMap((section) => section.items).find((item) => item.key === key) ?? null;
}

/** The menu item the address belongs under: the one whose path is the longest start of it */
export function menuPathFor(path: string): string | null {
  const paths = MENU.flatMap((section) => section.items).flatMap((item) => (item.path ? [item.path] : []));
  const holding = paths.filter((menuPath) => path === menuPath || path.startsWith(`${menuPath}/`) || (menuPath === "monsters" && path.startsWith("monster/")));
  return holding.sort((a, b) => b.length - a.length)[0] ?? null;
}
