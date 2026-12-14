// Key presses on nethack.app that open Pocket NetHack's search, or the page of the newest name in the message feed, over the game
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
  }
}

export function startKeyboardShortcuts(): void {
  // Listening in the capture phase on the window gets the key before the game does.
  // The window over the game stops every key in a listener of its own, added after this one.
  window.addEventListener("keydown", onKeydown, true);
}
