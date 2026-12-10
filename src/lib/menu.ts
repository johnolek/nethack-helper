// The site menu. It is lettered in order like an in-game menu, and pressing a letter opens that page.
import { ROLES, roleSlug } from "./roles";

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

const SOKOBAN_URL = "https://nethack-sokoban.inimical.dev/";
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
  { title: "Identify", items: [{ path: "identify", glyph: "?", color: "white", title: "Identify" }] },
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
  { title: "Practice", items: [{ href: SOKOBAN_URL, glyph: "0", color: "white", title: "Sokoban trainer" }] },
  { title: "Run tracker", items: [{ path: "runs", glyph: "<", color: "yellow", title: "Runs" }] },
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
