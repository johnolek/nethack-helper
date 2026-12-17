// The key presses that open search, the newest name and the Ask box, kept in nethack.app's storage in the browser
import { isApplePlatform } from "../lib/platform";
import { commandShortcut, type Shortcut } from "../lib/shortcut";
import { ADDED } from "./shared";

export type ShortcutName = "search" | "newestName" | "ask";

const STORAGE_KEYS: Record<ShortcutName, string> = {
  search: `${ADDED}-search-shortcut`,
  newestName: `${ADDED}-newest-name-shortcut`,
  ask: `${ADDED}-ask-shortcut`,
};

/** Ctrl+Cmd+K on a Mac and Ctrl+Alt+K elsewhere, where Ctrl+K is search */
function askShortcut(): Shortcut {
  const apple = isApplePlatform();
  return { code: "KeyK", meta: apple, ctrl: true, alt: !apple, shift: false };
}

const DEFAULT_SHORTCUTS: Record<ShortcutName, () => Shortcut> = {
  search: () => commandShortcut("KeyK"),
  newestName: () => commandShortcut("Slash"),
  ask: askShortcut,
};

export function savedShortcut(name: ShortcutName): Shortcut {
  const saved = localStorage.getItem(STORAGE_KEYS[name]);
  return saved ? JSON.parse(saved) : DEFAULT_SHORTCUTS[name]();
}

export function saveShortcut(name: ShortcutName, shortcut: Shortcut): void {
  localStorage.setItem(STORAGE_KEYS[name], JSON.stringify(shortcut));
}
