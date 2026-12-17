// What the hero's containers hold: looked into before each question, or remembered from the player's own looks
import { dialogClosed, isReadingList, lineElements, pageAnswer, readHidden } from "../discoveries-list";
import { lineText } from "../item-rows";
import { watchPage } from "../shared";
import { character } from "./character";

// xname() in src/objnam.c adds this once the hero knows what a container holds. A look then takes no time.
const KNOWN_CONTENTS = / containing \d+ items?\b/;
const BAG = /\bbag\b/;
const KNOWN_NOT_CURSED = /\b(blessed|uncursed)\b/;
// container_contents() in src/end.c heads the look's window with this
const CONTENTS_HEADING = "Contents of ";
// ia_addmenu() in src/iactions.c
const OPEN_ENTRY = "Open this container";
// The look and quit choices of use_container() in src/pickup.c
const LOOK_KEY = ":";
const QUIT_KEY = "q";

export interface ContainerLook {
  /** The container's line in the inventory, or the heading of the player's own look */
  container: string;
  contents: string[];
  /** The player's own look, from before the question */
  earlier: boolean;
}

interface PlayerLook {
  character: string;
  contents: string[];
}

// The player's own looks, by their window's heading
const playerLooks = new Map<string, PlayerLook>();

/**
 * Opening a cursed bag of holding destroys some of what it holds, even just to look (boh_loss() in
 * use_container(), src/pickup.c). An unidentified bag may be one.
 */
export function mayDestroyContents(line: string): boolean {
  return BAG.test(line) && !KNOWN_NOT_CURSED.test(line);
}

function itemText(row: HTMLElement): string {
  const item = row.querySelector(".inv-text");
  return item?.textContent ?? "";
}

function containerRows(): HTMLElement[] {
  const rows = [...document.querySelectorAll<HTMLElement>(".inventory .inv-item")];
  return rows.filter((row) => KNOWN_CONTENTS.test(itemText(row)));
}

function rowLine(row: HTMLElement): string {
  const letter = row.querySelector(".inv-letter");
  return `${letter?.textContent ?? ""} - ${itemText(row)}`;
}

function menuEntry(matches: (entry: HTMLElement) => boolean): HTMLElement | null {
  const entries = [...document.querySelectorAll<HTMLElement>(".dialog.menu-dialog .menu-item")];
  return entries.find(matches) ?? null;
}

function entryLetter(entry: HTMLElement): string {
  const letter = entry.querySelector(".inv-letter");
  return letter?.textContent ?? "";
}

function openEntry(): HTMLElement | null {
  return menuEntry((entry) => (entry.textContent ?? "").includes(OPEN_ENTRY));
}

function lookEntry(): HTMLElement | null {
  return menuEntry((entry) => entryLetter(entry) === LOOK_KEY);
}

function quitEntry(): HTMLElement | null {
  return menuEntry((entry) => entryLetter(entry) === QUIT_KEY);
}

function contentsLines(dialog: HTMLElement): string[] {
  return lineElements(dialog).map(lineText);
}

function contentsDialog(): HTMLElement | null {
  for (const dialog of document.querySelectorAll<HTMLElement>(".dialog.text-dialog")) {
    const [heading] = contentsLines(dialog);
    if (heading?.startsWith(CONTENTS_HEADING)) return dialog;
  }
  return null;
}

/** Closes the item or container menu this look opened when a later step gets no answer */
function cancelOpenMenu(): null {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>(".dialog.menu-dialog .dialog-buttons button")];
  const cancel = buttons.find((button) => button.textContent === "Cancel");
  cancel?.click();
  return null;
}

/** Each step clicks what the game shows and waits for the next window */
async function lookThroughMenus(row: HTMLElement): Promise<string[] | null> {
  row.click();
  const open = await pageAnswer(openEntry);
  if (!open) return cancelOpenMenu();
  open.click();
  const look = await pageAnswer(lookEntry);
  if (!look) return cancelOpenMenu();
  look.click();
  const dialog = await pageAnswer(contentsDialog);
  if (!dialog) return cancelOpenMenu();
  const contents = contentsLines(dialog).slice(1).filter((line) => line.trim());
  dialog.querySelector<HTMLButtonElement>(".dialog-buttons button.primary")?.click();
  // use_container() asks again after a look
  const quit = await pageAnswer(quitEntry);
  if (!quit) return cancelOpenMenu();
  quit.click();
  await pageAnswer(dialogClosed);
  return contents;
}

/** Only this hero's looks: a new game may carry a container with the same name */
function playerLooksList(): ContainerLook[] {
  const hero = character();
  const looks = [...playerLooks].filter(([, look]) => look.character === hero);
  return looks.map(([container, look]) => ({ container, contents: look.contents, earlier: true }));
}

/**
 * Looks into each container one at a time. A container that may destroy its contents is left shut.
 * The player's own looks stand in for it.
 */
export async function containerLooks(): Promise<ContainerLook[]> {
  const looks: ContainerLook[] = [];
  let leftShut = false;
  for (const row of containerRows()) {
    const line = rowLine(row);
    const contents = mayDestroyContents(line) ? null : await readHidden(() => lookThroughMenus(row));
    if (contents) looks.push({ container: line, contents, earlier: false });
    else leftShut = true;
  }
  return leftShut ? [...looks, ...playerLooksList()] : looks;
}

function rememberPlayerLook(): void {
  const dialog = contentsDialog();
  if (!dialog || isReadingList()) return;
  const [heading, ...contents] = contentsLines(dialog);
  playerLooks.set(heading, { character: character(), contents: contents.filter((line) => line.trim()) });
}

export function startRememberingLooks(): void {
  watchPage(rememberPlayerLook);
}
