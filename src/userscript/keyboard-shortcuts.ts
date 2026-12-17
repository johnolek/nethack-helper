// Key presses on nethack.app that open Pocket NetHack's search, open the newest name's page or switch ASCII mode
import { matchesShortcut } from "../lib/shortcut";
import { isOn } from "./feature-switches";
import { newestNameLink } from "./newest-name";
import { openPage, openSearch } from "./page-modal";
import { savedShortcut } from "./shortcut-settings";
import { isWaitingForShortcut, takeShortcut } from "./shortcut-button";

function openNewestName(): void {
  const link = newestNameLink();
  if (link) openPage(link.path);
}

/** The game turns its button off before it has read its options and in a replay. A click on it then does nothing. */
function toggleAscii(): void {
  document.querySelector<HTMLButtonElement>(".map-zoom .ascii-toggle")?.click();
}

function keepFromGame(event: KeyboardEvent): void {
  event.preventDefault();
  event.stopImmediatePropagation();
}

function onKeydown(event: KeyboardEvent): void {
  if (isWaitingForShortcut()) {
    takeShortcut(event);
    return;
  }
  if (isOn("searchShortcut") && matchesShortcut(event, savedShortcut("search"))) {
    keepFromGame(event);
    openSearch();
  } else if (isOn("newestNameShortcut") && matchesShortcut(event, savedShortcut("newestName"))) {
    keepFromGame(event);
    openNewestName();
  } else if (isOn("asciiShortcut") && matchesShortcut(event, savedShortcut("ascii"))) {
    keepFromGame(event);
    toggleAscii();
  }
}

export function startKeyboardShortcuts(): void {
  // Listening in the capture phase on the window gets the key before the game does.
  // The window over the game stops every key in a listener of its own, added after this one.
  window.addEventListener("keydown", onKeydown, true);
}
