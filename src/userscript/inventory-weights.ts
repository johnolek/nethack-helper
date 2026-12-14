// Each item row in the inventory sidebar and the game's item lists shows what its item weighs
// A line under the sidebar shows the total beside the hero's capacity
import type { Weight } from "../api/weights";
import { listedContents, rememberListedContents } from "./container-contents";
import { keepListCurrent, latestList, tidyOnListRead } from "./discovered-types";
import { isOn } from "./feature-switches";
import { carrier, goldPieces, hero } from "./hero";
import { inventoryFooter } from "./inventory-footer";
import { dialogLists, sidebarRows, textLineStyles, type ItemRow } from "./item-rows";
import { ADDED, addStyles, discoveriesApi, FADE, FADE_KEYFRAMES, loaded, rangeText, watchPage, weightsApi, type DiscoveriesApi, type WeightsApi } from "./shared";


const ROW_WEIGHT = `${ADDED}-weight`;
const CARRIED = `${ADDED}-carried`;
const OVER = `${CARRIED}-over`;

// --muted, --mono and --danger are nethack.app's own
const STYLES = `
.${ROW_WEIGHT} {
  flex: none; margin-left: auto; padding-left: 1ch;
  font: calc(11px * var(--text-scale, 1)) var(--mono, monospace); color: var(--muted, #9a9a9a);
}
.${ROW_WEIGHT} + .${ADDED} { margin-left: 0; }
.${CARRIED} { margin-left: auto; }
.${OVER} { color: var(--danger, #e5534b); }
@media (prefers-reduced-motion: no-preference) {
  .${ROW_WEIGHT}, .${CARRIED} { animation: ${FADE} 0.2s ease-out; }
}
${FADE_KEYFRAMES}
${textLineStyles(ROW_WEIGHT)}
`;

/** "20", "10-500", or "15+" when nothing limits it. Empty for no weight. */
function weightText(weight: Weight | null): string {
  if (!weight) return "";
  if (weight.max === null) return `${weight.min}+`;
  return rangeText({ min: weight.min, max: weight.max });
}

function addRowWeight(text: ChildNode): HTMLElement {
  const rowWeight = document.createElement("span");
  rowWeight.className = `${ADDED} ${ROW_WEIGHT}`;
  text.after(rowWeight);
  return rowWeight;
}

/** The game reuses a row for another item, so a row's weight is checked against its line every time */
function tidyRow(itemRow: ItemRow, weight: Weight | null): void {
  const wanted = weightText(weight);
  const rowWeight = itemRow.row.querySelector(`.${ROW_WEIGHT}`);
  if (!wanted) {
    rowWeight?.remove();
    return;
  }
  const shown = rowWeight ?? addRowWeight(itemRow.text);
  if (shown.textContent !== wanted) shown.textContent = wanted;
}

function addCarried(footer: Element): HTMLElement {
  const carried = document.createElement("span");
  carried.className = `${ADDED} ${CARRIED}`;
  footer.append(carried);
  return carried;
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

/** What each row's item weighs. A container's contents are looked for among the lines of its own list. */
function listWeights(apis: Apis, rows: ItemRow[]): (Weight | null)[] {
  const lines = rows.map((row) => row.line);
  const listed = listedContents();
  return lines.map((line) => apis.weights.lineWeight(line, { contents: apis.weights.contentsFor(line, lines, listed), typeNames: typeNames(apis, line) }));
}

function tidyList(apis: Apis, rows: ItemRow[]): void {
  const weights = listWeights(apis, rows);
  rows.forEach((row, index) => tidyRow(row, weights[index]));
}

/** "412 / 875", or the total alone when the status panel doesn't show what the capacity rests on */
function tidyCarried(apis: Apis, rows: ItemRow[]): void {
  const footer = inventoryFooter();
  if (!footer) return;
  const gold = apis.weights.lineWeight(`${goldPieces()} gold pieces`);
  const total = apis.weights.totalWeight([...listWeights(apis, rows), gold]);
  const hero = carrier();
  const capacity = hero ? apis.weights.carryingCapacity(hero) : null;
  const wanted = capacity === null ? weightText(total) : `${weightText(total)} / ${capacity}`;
  const carried = footer.querySelector<HTMLElement>(`.${CARRIED}`) ?? addCarried(footer);
  if (carried.textContent !== wanted) carried.textContent = wanted;
  carried.classList.toggle(OVER, capacity !== null && total.min > capacity);
}

function removeWeights(): void {
  for (const added of document.querySelectorAll(`.${ROW_WEIGHT}, .${CARRIED}`)) added.remove();
}

/** Runs after every change to the page, its own included, so it changes nothing once every row and the total are in order */
function tidyWeights(apis: Apis): void {
  rememberListedContents(apis.weights);
  if (!isOn("inventoryWeights")) {
    removeWeights();
    return;
  }
  const rows = sidebarRows();
  const lines = rows.map((row) => row.line);
  // Any change to the inventory can come with a discovery
  const wantsList = lines.some((line) => hasWeightRange(apis, line));
  keepListCurrent(wantsList ? lines : []);
  for (const list of [rows, ...dialogLists()]) tidyList(apis, list);
  tidyCarried(apis, rows);
}

export async function startInventoryWeights(): Promise<void> {
  const [weights, discoveries] = await Promise.all([loaded(weightsApi), loaded(discoveriesApi)]);
  if (!weights || !discoveries) return;
  const apis: Apis = { weights, discoveries };
  addStyles(STYLES);
  tidyOnListRead(() => tidyWeights(apis));
  watchPage(() => tidyWeights(apis));
}
