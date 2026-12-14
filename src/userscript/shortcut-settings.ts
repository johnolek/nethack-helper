// The key presses that open search and the newest name, kept in nethack.app's storage in the browser
import { commandShortcut, type Shortcut } from "../lib/shortcut";
import { ADDED } from "./shared";

export type ShortcutName = "search" | "newestName";

const STORAGE_KEYS: Record<ShortcutName, string> = {
  search: `${ADDED}-search-shortcut`,
  newestName: `${ADDED}-newest-name-shortcut`,
};

const DEFAULT_CODES: Record<ShortcutName, string> = {
  search: "KeyK",
  newestName: "Slash",
};

export function savedShortcut(name: ShortcutName): Shortcut {
  const saved = localStorage.getItem(STORAGE_KEYS[name]);
  return saved ? JSON.parse(saved) : commandShortcut(DEFAULT_CODES[name]);
}

export function saveShortcut(name: ShortcutName, shortcut: Shortcut): void {
  localStorage.setItem(STORAGE_KEYS[name], JSON.stringify(shortcut));
}
