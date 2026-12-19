// The shortcuts the player can change, kept in nethack.app's storage in the browser
import { loadSaved, saveValue } from "../lib/saved";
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
  const saved = loadSaved<Shortcut | null>(STORAGE_KEYS[name], null);
  return saved ?? DEFAULT_SHORTCUTS[name]();
}

export function saveShortcut(name: ShortcutName, shortcut: Shortcut): void {
  saveValue(STORAGE_KEYS[name], shortcut);
}
