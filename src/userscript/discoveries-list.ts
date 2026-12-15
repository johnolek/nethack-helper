// Finds the game's discoveries list (the \ command) on the page, and reads it without showing it
import { ADDED, addStyles } from "./shared";

// On <html> while the list is read, so the game's menu and the list's dialog are never seen
const READING = `${ADDED}-reading-list`;

const STYLES = `
.${READING} .menubar-list, .${READING} .dialog-backdrop { display: none; }
`;

// The menu bar's menu that holds the game's Discoveries entry
const MENU_TITLE = "Info";
const DISCOVERIES_KEY = "\\";
// Printed in place of the list by dodiscovered() in src/o_init.c
const NOTHING_DISCOVERED = "You haven't discovered anything yet...";
const ANSWER_TIMEOUT_MS = 3000;

let reading = false;
let stylesAdded = false;

/** True while the script reads the list behind the player's back */
export function isReadingList(): boolean {
  return reading;
}

/** Every NetHack text window is a .text-dialog. The discoveries list is told apart by its first line. */
export function discoveriesDialog(): HTMLElement | null {
  for (const dialog of document.querySelectorAll<HTMLElement>(".dialog.text-dialog")) {
    const firstLine = dialog.querySelector(".text-body > div");
    if (firstLine?.textContent?.startsWith("Discoveries,")) return dialog;
  }
  return null;
}

export function lineElements(dialog: HTMLElement): HTMLElement[] {
  return [...dialog.querySelectorAll<HTMLElement>(".text-body > div")];
}

export function listText(dialog: HTMLElement): string {
  return lineElements(dialog)
    .map((line) => line.textContent ?? "")
    .join("\n");
}

/**
 * Waits for the game to redraw the page in answer to a click this script made.
 * A MutationObserver runs find() after every change to the page until it returns something.
 * @returns What find() returned, or null when ANSWER_TIMEOUT_MS passed first
 */
function answer<T>(find: () => T | null): Promise<T | null> {
  return new Promise((resolve) => {
    const settle = (found: T | null) => {
      observer.disconnect();
      clearTimeout(timeout);
      resolve(found);
    };
    const check = () => {
      const found = find();
      if (found !== null) settle(found);
    };
    const observer = new MutationObserver(check);
    const timeout = setTimeout(() => settle(null), ANSWER_TIMEOUT_MS);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    check();
  });
}

function menuTitle(): HTMLElement | null {
  const titles = [...document.querySelectorAll<HTMLElement>(".menubar-title")];
  return titles.find((title) => title.textContent?.trim() === MENU_TITLE) ?? null;
}

function pressMenuTitle(title: HTMLElement): void {
  // The menu bar opens and closes a menu on mousedown
  title.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
}

function discoveriesMenuItem(): HTMLButtonElement | null {
  const keys = [...document.querySelectorAll(".menubar-list .menubar-key")];
  const key = keys.find((element) => element.textContent === DISCOVERIES_KEY);
  return key?.closest("button") ?? null;
}

function nothingDiscovered(): boolean {
  const message = document.querySelector(".messages .message.current");
  return message?.textContent === NOTHING_DISCOVERED;
}

/** The dialog, or true when the game says there is nothing to list */
function listOrNothing(): HTMLElement | true | null {
  return discoveriesDialog() ?? (nothingDiscovered() ? true : null);
}

function dialogClosed(): true | null {
  return discoveriesDialog() ? null : true;
}

async function readThroughMenu(title: HTMLElement): Promise<string | null> {
  pressMenuTitle(title);
  const item = await answer(discoveriesMenuItem);
  // The game disables the entry while it waits for an answer to something else
  if (!item || item.disabled) {
    if (item) pressMenuTitle(title);
    return null;
  }
  item.click();
  const list = await answer(listOrNothing);
  if (list === null) return null;
  if (list === true) return "";
  const text = listText(list);
  list.querySelector<HTMLButtonElement>(".dialog-buttons button.primary")?.click();
  await answer(dialogClosed);
  return text;
}

/**
 * Runs the game's Discoveries command from its menu bar with the menu and the list hidden, then closes the list.
 * The command takes no game time.
 * @returns The list, one line per row, empty when nothing is discovered. Null when the game is busy with a dialog or a question.
 */
export async function readDiscoveriesList(): Promise<string | null> {
  const title = menuTitle();
  if (reading || !title || document.querySelector(".dialog-backdrop")) return null;
  if (!stylesAdded) addStyles(STYLES);
  stylesAdded = true;
  reading = true;
  document.documentElement.classList.add(READING);
  try {
    return await readThroughMenu(title);
  } finally {
    document.documentElement.classList.remove(READING);
    reading = false;
  }
}
