// Each unidentified item in the inventory sidebar gets a button that lists what the item can be
import type { ItemOdds, ItemType, PriceRange, RuledOutType } from "../api/discoveries";
import { leftOutText, shareText } from "./discoveries-button";
import { readDiscoveriesList } from "./discoveries-list";
import { discoveriesApi, hero, type DiscoveriesApi } from "./hero";
import { openModal } from "./modal";
import { ADDED, addStyles, FADE, FADE_KEYFRAMES, SITE_URL, watchPage } from "./shared";

const COPY = {
  button: "?",
  buttonTitle: "Analyze item",
  buy: (prices: string) => `buy ${prices}`,
  sell: (prices: string) => `sell ${prices}`,
  noPrice: "No shop price seen",
  type: "Item",
  chance: "Odds",
  basePrice: "Base price",
  unknownLine: "Two discoveries share this name",
};

const BUTTON = `${ADDED}-odds-button`;
const ODDS = `${ADDED}-odds`;

// --hp, --danger, --muted and --mono are nethack.app's own
const STYLES = `
.${BUTTON} {
  flex: none; margin-left: auto; padding: 0 5px; border: 1px solid var(--border, #3a3a3a); border-radius: 4px;
  font-family: var(--mono, monospace); color: var(--muted, #9a9a9a);
}
.${BUTTON}:hover { border-color: var(--border-hover, #555); color: inherit; }
.${ODDS} { display: flex; flex-direction: column; gap: 10px; min-width: 320px; max-width: 900px; min-height: 0; overflow: auto; }
.${ODDS}-heading { font-weight: 600; }
.${ODDS} table { border-collapse: collapse; font: calc(12px * var(--text-scale, 1))/1.35 var(--mono, monospace); }
.${ODDS} th { text-align: left; font-weight: 700; }
.${ODDS} th, .${ODDS} td { padding: 1px 2ch 1px 0; vertical-align: top; }
.${ODDS} .number { text-align: right; white-space: nowrap; }
.${ODDS} td:first-child { white-space: nowrap; }
.${ODDS} a { color: inherit; text-decoration: none; }
.${ODDS} a:hover { text-decoration: underline; }
.${ODDS} .ruled-out a { color: var(--muted, #9a9a9a); text-decoration: line-through; }
.${ODDS} .good { color: var(--hp, #3fb950); }
.${ODDS} .bad { color: var(--danger, #e5534b); }
.${ODDS} .note, .${ODDS} .left-out { color: var(--muted, #9a9a9a); }
@media (prefers-reduced-motion: no-preference) {
  .${BUTTON} { animation: ${FADE} 0.2s ease-out; }
}
${FADE_KEYFRAMES}
`;

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text: string): HTMLElementTagNameMap[K] {
  const made = document.createElement(tag);
  made.className = className;
  made.textContent = text;
  return made;
}

/** "80" or "80-100" */
function rangeText(range: PriceRange): string {
  return range.max > range.min ? `${range.min}-${range.max}` : `${range.min}`;
}

function pricesText(odds: ItemOdds): string {
  const prices: string[] = [];
  if (odds.buy) prices.push(COPY.buy(rangeText(odds.buy)));
  if (odds.sell) prices.push(COPY.sell(rangeText(odds.sell)));
  return prices.length ? prices.join(", ") : COPY.noPrice;
}

function typeLink(type: ItemType | RuledOutType): HTMLAnchorElement {
  const link = element("a", type.lean, type.name);
  link.href = `${SITE_URL}/${type.path}`;
  link.target = "_blank";
  link.rel = "noopener";
  return link;
}

function typeRow(type: ItemType, showChance: boolean): HTMLTableRowElement {
  const row = document.createElement("tr");
  const name = document.createElement("td");
  name.append(typeLink(type));
  row.append(name);
  if (showChance) row.append(element("td", "number", type.share === null ? "" : shareText(type.share)));
  row.append(element("td", "number", `${type.cost}`), element("td", "note", type.note));
  return row;
}

function ruledOutRow(type: RuledOutType, showChance: boolean): HTMLTableRowElement {
  const row = document.createElement("tr");
  row.className = "ruled-out";
  const name = document.createElement("td");
  name.append(typeLink(type));
  row.append(name);
  if (showChance) row.append(element("td", "number", ""));
  row.append(element("td", "number", `${type.cost}`), element("td", "note", type.owner));
  return row;
}

function headingRow(showChance: boolean): HTMLTableRowElement {
  const row = document.createElement("tr");
  row.append(element("th", "", COPY.type));
  if (showChance) row.append(element("th", "number", COPY.chance));
  row.append(element("th", "number", COPY.basePrice), element("th", "", ""));
  return row;
}

function typesTable(odds: ItemOdds): HTMLTableElement {
  const showChance = odds.types.length > 1;
  const table = document.createElement("table");
  table.append(headingRow(showChance));
  for (const type of odds.types) table.append(typeRow(type, showChance));
  for (const type of odds.ruledOut) table.append(ruledOutRow(type, showChance));
  return table;
}

// One pane, filled again for each item
let oddsPane: HTMLElement | null = null;

/** @param odds Null when the hero's name for the item's type is on no line of the list, or on more than one */
function oddsElements(odds: ItemOdds | null): HTMLElement[] {
  if (!odds) return [element("div", "", COPY.unknownLine)];
  const elements: HTMLElement[] = [element("div", "", pricesText(odds)), typesTable(odds)];
  const leftOut = leftOutText(odds);
  if (leftOut) elements.push(element("div", "left-out", leftOut));
  return elements;
}

async function showOdds(api: DiscoveriesApi, inventoryLine: string): Promise<void> {
  const list = await readDiscoveriesList();
  if (list === null) return;
  const odds = api.itemOdds(inventoryLine, list, hero(api));
  oddsPane ??= element("div", ODDS, "");
  oddsPane.replaceChildren(...oddsElements(odds));
  openModal(oddsPane, element("div", `${ODDS}-heading`, inventoryLine), inventoryLine);
}

function inventoryLine(row: Element): string {
  const text = row.querySelector(".inv-text");
  return text?.textContent ?? "";
}

/** The row is the game's own button, so its button here is a span and the click is caught on the way down to it */
function addButton(row: Element): void {
  const button = element("span", `${ADDED} ${BUTTON}`, COPY.button);
  button.title = COPY.buttonTitle;
  row.append(button);
}

/** Runs after every change to the page, its own included, so it changes nothing once every row is in order */
function tidyRows(api: DiscoveriesApi): void {
  for (const row of document.querySelectorAll(".inventory .inv-item")) {
    const button = row.querySelector(`.${BUTTON}`);
    const wanted = api.isUnidentified(inventoryLine(row));
    if (wanted && !button) addButton(row);
    if (!wanted && button) button.remove();
  }
}

function showClickedRowOdds(api: DiscoveriesApi, event: MouseEvent): void {
  const button = event.target instanceof Element ? event.target.closest(`.${BUTTON}`) : null;
  const row = button?.closest(".inv-item");
  if (!row) return;
  // The game opens the item's menu on a click anywhere in the row
  event.stopPropagation();
  event.preventDefault();
  void showOdds(api, inventoryLine(row));
}

export async function startInventoryOdds(): Promise<void> {
  let api: DiscoveriesApi;
  try {
    api = await discoveriesApi();
  } catch (error) {
    console.error(error);
    return;
  }
  addStyles(STYLES);
  watchPage(() => tidyRows(api));
  document.addEventListener("click", (event) => showClickedRowOdds(api, event), true);
}
