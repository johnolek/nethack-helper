// Finds the game's discoveries list (the \ command) on the page, and reads it or another game window without showing it
import { MODAL } from "./modal";
import { ADDED, addStyles } from "./shared";

// On <html> from the moment a read is asked for, so the other userscript holds off
const LOCKED = `${ADDED}-read-lock`;
// On <html> while the game's menu and dialogs are hidden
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
// The game's menu entries stay off until it waits for a command again, a moment after a window closes
const COMMAND_WAIT_MS = 500;

let stylesAdded = false;

/** True while either userscript reads a window behind the player's back */
export function isReadingList(): boolean {
  return document.documentElement.classList.contains(READING);
}

/** Every NetHack text window is a .text-dialog. The discoveries list is told apart by its first line. */
export function discoveriesDialog(): HTMLElement | null {
  for (const dialog of document.querySelectorAll<HTMLElement>(".dialog.text-dialog")) {
    const firstLine = dialog.querySelector(".text-body > div");
    if (firstLine?.textContent?.startsWith("Discoveries,")) return dialog;
  }
  return null;
}

/** A text window's lines, or a read-only menu's. The game shows ^O and ^X as read-only menus. */
export function lineElements(dialog: HTMLElement): HTMLElement[] {
  return [...dialog.querySelectorAll<HTMLElement>(".text-body > div, .menu-items.readonly > div")];
}

export function listText(dialog: HTMLElement): string {
  return lineElements(dialog)
    .map((line) => line.textContent ?? "")
    .join("\n");
}

/**
 * Waits for the game to redraw the page in answer to a click this script made.
 * A MutationObserver runs find() after every change to the page until it returns something.
 * @returns What find() returned, or null when the timeout passed first
 */
export function pageAnswer<T>(find: () => T | null, timeoutMs = ANSWER_TIMEOUT_MS): Promise<T | null> {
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
    const timeout = setTimeout(() => settle(null), timeoutMs);
    // The game waiting for a command again changes only attributes
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributeFilter: ["disabled", "data-commanding"] });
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

/**
 * @param key The entry's key as the menu shows it: "\\" or "^O"
 * @returns Null while the menu is closed or the entry is off
 */
function enabledMenuItem(key: string): HTMLButtonElement | null {
  const keys = [...document.querySelectorAll(".menubar-list .menubar-key")];
  const keyElement = keys.find((element) => element.textContent === key);
  const item = keyElement?.closest("button");
  return item && !item.disabled ? item : null;
}

function newestMessage(): Element | null {
  return document.querySelector(".messages > .message:last-child");
}

/** @param before The newest message when the command was run. An earlier read's line stays in the feed. */
function nothingDiscoveredSince(before: Element | null): boolean {
  const newest = newestMessage();
  return newest !== before && newest?.textContent === NOTHING_DISCOVERED;
}

/** No dialog is open when the read starts, so the first window is the one it opened */
function infoDialog(): HTMLElement | null {
  return document.querySelector<HTMLElement>(".dialog.text-dialog, .dialog.menu-dialog:has(.menu-items.readonly)");
}

/** The window, or true when the Discoveries command printed that there is nothing to list */
function windowOrNothing(key: string, newestBefore: Element | null): HTMLElement | true | null {
  const nothing = key === DISCOVERIES_KEY && nothingDiscoveredSince(newestBefore);
  return infoDialog() ?? (nothing ? true : null);
}

/** The backdrop stays a moment after the window goes. A read starts only when no backdrop is left. */
export function dialogClosed(): true | null {
  return document.querySelector(".dialog-backdrop") ? null : true;
}

async function readThroughMenu(title: HTMLElement, key: string): Promise<string | null> {
  pressMenuTitle(title);
  const item = await pageAnswer(() => enabledMenuItem(key), COMMAND_WAIT_MS);
  // The game turns the entry off while it waits for an answer to something else
  if (!item) {
    if (document.querySelector(".menubar-list")) pressMenuTitle(title);
    return null;
  }
  const newestBefore = newestMessage();
  item.click();
  const list = await pageAnswer(() => windowOrNothing(key, newestBefore));
  if (list === null) return null;
  if (list === true) return "";
  const text = listText(list);
  list.querySelector<HTMLButtonElement>(".dialog-buttons button.primary")?.click();
  await pageAnswer(dialogClosed);
  return text;
}

/** App.vue in nethack-web marks its .app element while the game waits for a command */
function waitingForCommand(): true | null {
  return document.querySelector(".app[data-commanding]") ? true : null;
}

/** The game turns its menu entries off while its Settings panel is open, and the panel has a backdrop of its own */
function isDialogOpen(): boolean {
  return document.querySelector(".dialog-backdrop, .settings-backdrop") !== null;
}

/** True when a hidden read could start now */
export function isGameFree(): boolean {
  const locked = document.documentElement.classList.contains(LOCKED);
  return !locked && !isDialogOpen() && waitingForCommand() !== null;
}

function addStylesOnce(): void {
  if (stylesAdded) return;
  addStyles(STYLES);
  stylesAdded = true;
}

/**
 * Runs read() with the game's menus and dialogs hidden
 * @returns Null without running read() when the game is busy with a dialog or a question
 */
export async function readHidden<T>(read: () => Promise<T | null>): Promise<T | null> {
  const root = document.documentElement;
  if (root.classList.contains(LOCKED) || isDialogOpen()) return null;
  root.classList.add(LOCKED);
  try {
    if (!(await pageAnswer(waitingForCommand, COMMAND_WAIT_MS))) return null;
    addStylesOnce();
    // A dialog the player's own command opens during the wait has to show
    root.classList.add(READING);
    return await read();
  } finally {
    root.classList.remove(READING, LOCKED);
  }
}

// The player may type the next question in the Ask box while Ask reads
function isInModal(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(`.${MODAL}`) !== null;
}

function keepKeyFromGame(event: KeyboardEvent): void {
  if (!isReadingList() || isInModal(event.target)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}

export function startReadKeyGuard(): void {
  // The game releases a chord on keyup, so only keydown is kept from it
  window.addEventListener("keydown", keepKeyFromGame, true);
}

/**
 * Runs a command from the game's Info menu hidden, then closes its window.
 * The Info commands this is used for take no game time.
 * @param key The entry's key as the menu shows it: "\\" or "^O"
 * @returns The window, one line per row, empty when the game printed that it has nothing to list. Null when the game is busy with a dialog or a question.
 */
export function readInfoWindow(key: string): Promise<string | null> {
  const title = menuTitle();
  if (!title) return Promise.resolve(null);
  return readHidden(() => readThroughMenu(title, key));
}

/** The discoveries list, as readInfoWindow() returns it */
export function readDiscoveriesList(): Promise<string | null> {
  return readInfoWindow(DISCOVERIES_KEY);
}
