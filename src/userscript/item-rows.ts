// The rows of the game's lists of items: the inventory sidebar, any menu of objects, and the look into a container
import { lineElements } from "./discoveries-list";
import { gameTexts, inventoryLine } from "./shared";

/** A flex row lets the element sit at the right end of a text window's line */
export function textLineStyles(addedClass: string): string {
  return `.text-body > div:has(> .${addedClass}) { display: flex; gap: 1ch; }`;
}

export interface ItemRow {
  row: HTMLElement;
  /** The game's text of the item. What the script adds to the row goes after it. */
  text: ChildNode;
  /** The item as the inventory names it: "an uncursed +0 dagger" */
  line: string;
}

/** The text of a line of a text window, without what the script added to it */
export function lineText(line: HTMLElement): string {
  return gameTexts(line)
    .map((text) => text.data)
    .join("");
}

export function sidebarRows(): ItemRow[] {
  const rows: ItemRow[] = [];
  for (const row of document.querySelectorAll<HTMLElement>(".inventory .inv-item")) {
    const text = row.querySelector(".inv-text");
    if (text) rows.push({ row, text, line: inventoryLine(row) });
  }
  return rows;
}

function menuRow(row: HTMLElement): ItemRow | null {
  const text = row.querySelector(".menu-text") ?? row.querySelector(".menu-field");
  if (!text) return null;
  // "3 of " when the player typed a count before the row's letter
  const countText = text.querySelector(".menu-count")?.textContent ?? "";
  const line = (text.textContent ?? "").slice(countText.length);
  return { row, text, line };
}

/** A menu lists objects when its rows show their tiles. A spell or option menu's rows have none. */
function menuRows(): ItemRow[] {
  const rows = [...document.querySelectorAll<HTMLElement>(".dialog.menu-dialog .menu-item:has(.inv-icon)")];
  return rows.map(menuRow).filter((row) => row !== null);
}

// container_contents() in src/end.c puts this heading over the list and two spaces before each item
const CONTENTS_HEADING = "Contents of ";
const CONTENTS_ITEM = /^\s+\S/;

function contentsRow(line: HTMLElement): ItemRow | null {
  const text = gameTexts(line)[0];
  if (!text || !CONTENTS_ITEM.test(text.data)) return null;
  return { row: line, text, line: text.data.trim() };
}

function contentsRows(): ItemRow[] {
  const rows: ItemRow[] = [];
  for (const dialog of document.querySelectorAll<HTMLElement>(".dialog.text-dialog")) {
    const lines = lineElements(dialog);
    if (!lines[0] || !lineText(lines[0]).startsWith(CONTENTS_HEADING)) continue;
    for (const line of lines) {
      const row = contentsRow(line);
      if (row) rows.push(row);
    }
  }
  return rows;
}

/** The item lists in the game's open dialogs, each list's rows in order */
export function dialogLists(): ItemRow[][] {
  return [menuRows(), contentsRows()];
}

export function itemRows(): ItemRow[] {
  return [sidebarRows(), ...dialogLists()].flat();
}
