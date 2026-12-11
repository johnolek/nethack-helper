// The key press that opens search, kept in nethack.app's storage in the browser
import { defaultSearchShortcut, type Shortcut } from "../lib/shortcut";
import { ADDED } from "./shared";

const STORAGE_KEY = `${ADDED}-search-shortcut`;

export function savedShortcut(): Shortcut {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : defaultSearchShortcut();
}

export function saveShortcut(shortcut: Shortcut): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(shortcut));
}
