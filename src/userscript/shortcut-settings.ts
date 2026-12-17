// The shortcuts the player can change, kept in nethack.app's storage in the browser
import { commandShortcut, controlCommandShortcut, type Shortcut } from "../lib/shortcut";
import { ADDED } from "./shared";

export type ShortcutName = "search" | "newestName" | "ask" | "ascii";

const STORAGE_KEYS: Record<ShortcutName, string> = {
  search: `${ADDED}-search-shortcut`,
  newestName: `${ADDED}-newest-name-shortcut`,
  ask: `${ADDED}-ask-shortcut`,
  ascii: `${ADDED}-ascii-shortcut`,
};

const DEFAULT_SHORTCUTS: Record<ShortcutName, () => Shortcut> = {
  search: () => commandShortcut("KeyK"),
  newestName: () => commandShortcut("Slash"),
  // Ctrl+K is search off the Mac
  ask: () => controlCommandShortcut("KeyK"),
  // Ctrl+A is the game's repeat command
  ascii: () => controlCommandShortcut("KeyA"),
};

export function savedShortcut(name: ShortcutName): Shortcut {
  const saved = localStorage.getItem(STORAGE_KEYS[name]);
  return saved ? JSON.parse(saved) : DEFAULT_SHORTCUTS[name]();
}

export function saveShortcut(name: ShortcutName, shortcut: Shortcut): void {
  localStorage.setItem(STORAGE_KEYS[name], JSON.stringify(shortcut));
}
