// A key press on nethack.app opens Pocket NetHack's search over the game
import { matchesShortcut } from "../lib/shortcut";
import { openSearch } from "./page-modal";
import { savedShortcut } from "./search-shortcut-setting";

function onKeydown(event: KeyboardEvent): void {
  if (!matchesShortcut(event, savedShortcut())) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  openSearch();
}

export function startSearchShortcut(): void {
  // Listening in the capture phase on the window gets the key before the game does
  window.addEventListener("keydown", onKeydown, true);
}
