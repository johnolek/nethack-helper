// The button in the page window's bar that shows the search shortcut and takes a new one
import { isApplePlatform } from "../lib/platform";
import { shortcutFrom, shortcutText, type Shortcut } from "../lib/shortcut";
import { savedShortcut, saveShortcut } from "./shortcut-settings";

const COPY = {
  shortcut: (keys: string) => `Search: ${keys}`,
  change: "Change shortcut",
  waiting: "Press the new shortcut",
  rule: () => `Hold ${isApplePlatform() ? "⌘, Ctrl or Option" : "Ctrl or Alt"} with a key, or press a function key. Escape cancels.`,
};

interface ShortcutControl {
  button: HTMLButtonElement;
  /** Called with each shortcut saved */
  onsaved: (shortcut: Shortcut) => void;
  /** The next key press with a modifier becomes the shortcut */
  waiting: boolean;
}

let control: ShortcutControl | null = null;

function setWaiting(shown: ShortcutControl, waiting: boolean): void {
  shown.waiting = waiting;
  const keys = shortcutText(savedShortcut("search"));
  shown.button.textContent = waiting ? COPY.waiting : COPY.shortcut(keys);
  shown.button.title = waiting ? COPY.rule() : COPY.change;
}

export function isWaitingForShortcut(): boolean {
  return control !== null && control.waiting;
}

/** Takes the key press as the new shortcut. Escape keeps the old one, and a plain key leaves the button waiting. */
export function takeShortcut(event: KeyboardEvent): void {
  if (!control) return;
  event.preventDefault();
  // The window over the game closes on Escape
  event.stopImmediatePropagation();
  if (event.key === "Escape") {
    setWaiting(control, false);
    return;
  }
  const shortcut = shortcutFrom(event);
  if (!shortcut) return;
  saveShortcut("search", shortcut);
  setWaiting(control, false);
  control.onsaved(shortcut);
}

/** @param onsaved Called with each shortcut saved */
export function shortcutButton(onsaved: (shortcut: Shortcut) => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  const built: ShortcutControl = { button, onsaved, waiting: false };
  setWaiting(built, false);
  button.addEventListener("click", () => setWaiting(built, !built.waiting));
  // A click in the frame gives the site the keys
  button.addEventListener("blur", () => setWaiting(built, false));
  control = built;
  return button;
}
