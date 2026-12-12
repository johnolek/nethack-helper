// Each row of the inventory sidebar shows what its item weighs, and a line under the rows shows the total beside the hero's capacity
import type { Weight } from "../api/weights";
import { listedContents, rememberListedContents } from "./container-contents";
import { keepListCurrent, latestList } from "./discovered-types";
import { carrier, discoveriesApi, goldPieces, hero, type DiscoveriesApi } from "./hero";
import { ADDED, addStyles, apiAddress, FADE, FADE_KEYFRAMES, rangeText, watchPage } from "./shared";

export type WeightsApi = typeof import("../api/weights");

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

function rowLine(row: Element): string {
  const lineText = row.querySelector(".inv-text");
  return lineText?.textContent ?? "";
}

function addRowWeight(lineText: Element): HTMLElement {
  const rowWeight = document.createElement("span");
  rowWeight.className = `${ADDED} ${ROW_WEIGHT}`;
  lineText.after(rowWeight);
  return rowWeight;
}

/** The game reuses a row for another item, so a row's weight is checked against its line every time */
function tidyRow(row: Element, weight: Weight | null): void {
  const lineText = row.querySelector(".inv-text");
  if (!lineText) return;
  const wanted = weightText(weight);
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
function tidyCarried(api: WeightsApi, total: Weight): void {
  const list = document.querySelector(".inventory .inv-list");
  if (!list) return;
  const hero = carrier();
  const capacity = hero ? api.carryingCapacity(hero) : null;
  const wanted = capacity === null ? weightText(total) : `${weightText(total)} / ${capacity}`;
  const carried = document.querySelector<HTMLElement>(`.${CARRIED}`) ?? addCarried(list);
  if (carried.textContent !== wanted) carried.textContent = wanted;
  carried.classList.toggle(OVER, capacity !== null && total.min > capacity);
}

interface Apis {
  weights: WeightsApi;
  discoveries: DiscoveriesApi;
}

/** An unidentified item whose types differ in weight */
function hasWeightRange(apis: Apis, line: string): boolean {
  const weight = apis.weights.lineWeight(line);
  return apis.discoveries.isUnidentified(line) && weight !== null && weight.max !== null && weight.max > weight.min;
}

/** The names of the types the discoveries list leaves the item. Null before the list is read or for an item it says nothing of. */
function typeNames(apis: Apis, line: string): string[] | null {
  const list = latestList();
  if (list === null || !hasWeightRange(apis, line)) return null;
  const odds = apis.discoveries.itemOdds(line, list, hero(apis.discoveries));
  return odds ? odds.types.map((type) => type.name) : null;
}

/** Runs after every change to the page, its own included, so it changes nothing once every row and the total are in order */
function tidyWeights(apis: Apis): void {
  rememberListedContents(apis.weights);
  const rows = [...document.querySelectorAll(".inventory .inv-item")];
  const lines = rows.map(rowLine);
  // Any change to the inventory can come with a discovery
  const wantsList = lines.some((line) => hasWeightRange(apis, line));
  keepListCurrent(wantsList ? lines : [], () => tidyWeights(apis));
  const listed = listedContents();
  const weights = lines.map((line) => apis.weights.lineWeight(line, { contents: apis.weights.contentsFor(line, lines, listed), typeNames: typeNames(apis, line) }));
  rows.forEach((row, index) => tidyRow(row, weights[index]));
  const gold = apis.weights.lineWeight(`${goldPieces()} gold pieces`);
  tidyCarried(apis.weights, apis.weights.totalWeight([...weights, gold]));
}

export async function startInventoryWeights(): Promise<void> {
  let apis: Apis;
  try {
    const [weights, discoveries] = await Promise.all([import(apiAddress("weights")), discoveriesApi()]);
    apis = { weights, discoveries };
  } catch (error) {
    console.error(error);
    return;
  }
  addStyles(STYLES);
  watchPage(() => tidyWeights(apis));
}
