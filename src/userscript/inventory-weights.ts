// Each row of the inventory sidebar shows what its item weighs, and a line under the rows shows the total beside the hero's capacity
import type { Weight } from "../api/weights";
import { carrier, goldPieces } from "./hero";
import { ADDED, addStyles, apiAddress, FADE, FADE_KEYFRAMES, rangeText, watchPage } from "./shared";

type WeightsApi = typeof import("../api/weights");

const ROW_WEIGHT = `${ADDED}-weight`;
const CARRIED = `${ADDED}-carried`;
const OVER = `${CARRIED}-over`;

// --muted, --mono, --border and --danger are nethack.app's own
const STYLES = `
.${ROW_WEIGHT} {
  flex: none; margin-left: auto; padding-left: 1ch;
  font: calc(11px * var(--text-scale, 1)) var(--mono, monospace); color: var(--muted, #9a9a9a);
}
.${ROW_WEIGHT} + .${ADDED} { margin-left: 0; }
.${CARRIED} {
  flex: none; padding: 4px 12px; border-top: 1px solid var(--border, #3a3a3a); text-align: right;
  font: calc(11px * var(--text-scale, 1)) var(--mono, monospace); color: var(--muted, #9a9a9a);
}
.${OVER} { color: var(--danger, #e5534b); }
@media (prefers-reduced-motion: no-preference) {
  .${ROW_WEIGHT}, .${CARRIED} { animation: ${FADE} 0.2s ease-out; }
}
${FADE_KEYFRAMES}
`;

/** "20", "10-500", or "15+" when nothing limits it. Empty for no weight. */
function weightText(weight: Weight | null): string {
  if (!weight) return "";
  if (weight.max === null) return `${weight.min}+`;
  return rangeText({ min: weight.min, max: weight.max });
}

/** The lines of the inventory sidebar, in order */
function inventoryLines(): string[] {
  const texts = [...document.querySelectorAll(".inventory .inv-item .inv-text")];
  return texts.map((text) => text.textContent ?? "");
}

function addRowWeight(lineText: Element): HTMLElement {
  const rowWeight = document.createElement("span");
  rowWeight.className = `${ADDED} ${ROW_WEIGHT}`;
  lineText.after(rowWeight);
  return rowWeight;
}

/** The game reuses a row for another item, so a row's weight is checked against its line every time */
function tidyRow(api: WeightsApi, row: Element): void {
  const lineText = row.querySelector(".inv-text");
  if (!lineText) return;
  const wanted = weightText(api.lineWeight(lineText.textContent ?? ""));
  const rowWeight = row.querySelector(`.${ROW_WEIGHT}`);
  if (!wanted) {
    rowWeight?.remove();
    return;
  }
  const shown = rowWeight ?? addRowWeight(lineText);
  if (shown.textContent !== wanted) shown.textContent = wanted;
}

function addCarried(list: Element): HTMLElement {
  const carried = document.createElement("div");
  carried.className = `${ADDED} ${CARRIED}`;
  list.after(carried);
  return carried;
}

/** "412 / 875", or the total alone when the status panel doesn't show what the capacity rests on */
function tidyCarried(api: WeightsApi): void {
  const list = document.querySelector(".inventory .inv-list");
  if (!list) return;
  const total = api.carriedWeight([...inventoryLines(), `${goldPieces()} gold pieces`]);
  const hero = carrier();
  const capacity = hero ? api.carryingCapacity(hero) : null;
  const wanted = capacity === null ? weightText(total) : `${weightText(total)} / ${capacity}`;
  const carried = document.querySelector<HTMLElement>(`.${CARRIED}`) ?? addCarried(list);
  if (carried.textContent !== wanted) carried.textContent = wanted;
  carried.classList.toggle(OVER, capacity !== null && total.min > capacity);
}

/** Runs after every change to the page, its own included, so it changes nothing once every row and the total are in order */
function tidyWeights(api: WeightsApi): void {
  for (const row of document.querySelectorAll(".inventory .inv-item")) tidyRow(api, row);
  tidyCarried(api);
}

export async function startInventoryWeights(): Promise<void> {
  let api: WeightsApi;
  try {
    api = await import(apiAddress("weights"));
  } catch (error) {
    console.error(error);
    return;
  }
  addStyles(STYLES);
  watchPage(() => tidyWeights(api));
}
