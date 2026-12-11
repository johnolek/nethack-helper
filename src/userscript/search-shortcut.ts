// A key press on nethack.app opens Pocket NetHack's search over the game
import { matchesShortcut } from "../lib/shortcut";
import { openSearch } from "./page-modal";
import { savedShortcut } from "./search-shortcut-setting";
import { isWaitingForShortcut, takeShortcut } from "./shortcut-button";

function onKeydown(event: KeyboardEvent): void {
  if (isWaitingForShortcut()) {
    takeShortcut(event);
    return;
  }
  const shortcut = savedShortcut();
  if (!matchesShortcut(event, shortcut)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  openSearch();
}

export function startSearchShortcut(): void {
  // Listening in the capture phase on the window gets the key before the game does.
  // The window over the game stops every key in a listener of its own, added after this one.
  window.addEventListener("keydown", onKeydown, true);
}
