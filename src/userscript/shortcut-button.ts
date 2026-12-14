// A button that shows a saved shortcut and takes a new one
import { isApplePlatform } from "../lib/platform";
import { shortcutFrom, shortcutText } from "../lib/shortcut";
import { savedShortcut, saveShortcut, type ShortcutName } from "./shortcut-settings";

const COPY = {
  change: "Change shortcut",
  waiting: "Press the new shortcut",
  rule: () => `Hold ${isApplePlatform() ? "⌘, Ctrl or Option" : "Ctrl or Alt"} with a key, or press a function key. Escape cancels.`,
};

interface ShortcutControl {
  button: HTMLButtonElement;
  name: ShortcutName;
}

// The button whose next key press with a modifier becomes its shortcut
let waitingControl: ShortcutControl | null = null;

function showShortcut(control: ShortcutControl): void {
  control.button.textContent = shortcutText(savedShortcut(control.name));
  control.button.title = COPY.change;
}

function stopWaiting(control: ShortcutControl): void {
  if (waitingControl === control) waitingControl = null;
  showShortcut(control);
}

function startWaiting(control: ShortcutControl): void {
  if (waitingControl) stopWaiting(waitingControl);
  waitingControl = control;
  control.button.textContent = COPY.waiting;
  control.button.title = COPY.rule();
}

/** A button removed along with the settings panel gets no blur event */
export function isWaitingForShortcut(): boolean {
  return waitingControl !== null && waitingControl.button.isConnected;
}

/** Takes the key press as the new shortcut. Escape keeps the old one, and a plain key leaves the button waiting. */
export function takeShortcut(event: KeyboardEvent): void {
  const control = waitingControl;
  if (!control) return;
  event.preventDefault();
  // The settings panel closes on Escape
  event.stopImmediatePropagation();
  if (event.key === "Escape") {
    stopWaiting(control);
    return;
  }
  const shortcut = shortcutFrom(event);
  if (!shortcut) return;
  saveShortcut(control.name, shortcut);
  stopWaiting(control);
}

export function shortcutButton(name: ShortcutName): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  const control: ShortcutControl = { button, name };
  showShortcut(control);
  button.addEventListener("click", () => (waitingControl === control ? stopWaiting(control) : startWaiting(control)));
  button.addEventListener("blur", () => stopWaiting(control));
  return button;
}
