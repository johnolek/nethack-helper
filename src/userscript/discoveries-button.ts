// The discoveries list (the \ command) gets a button when it has an unidentified line with a price.
// The button writes under each such line what it can still be.
import type { Hero, LineOdds, PossibleType, Shopper } from "../api/discoveries";
import { ADDED, addStyles, SITE_URL, watchPage } from "./shared";

type DiscoveriesApi = typeof import("../api/discoveries");

const COPY = {
  button: "Analyze items",
  working: "Analyzing...",
  failed: "Couldn't reach Pocket NetHack",
  underOnePercent: "<1%",
  ignoredSell: "ignored sell price",
  onlyUsedSell: (price: number) => `only used sell price of ${price}`,
};

// Every element added to the dialog carries this class
const IN_DIALOG = `${ADDED}-in-dialog`;

// --hp, --danger and --muted are nethack.app's own colors
const STYLES = `
.${ADDED}-row { display: block; padding-left: 6ch; color: inherit; text-decoration: none; }
a.${ADDED}-row:hover { text-decoration: underline; }
.${ADDED}-row.good { color: var(--hp, #3fb950); }
.${ADDED}-row.bad { color: var(--danger, #e5534b); }
.${ADDED}-row.left-out { color: var(--muted, #9a9a9a); }
.${ADDED}-error { align-self: center; color: var(--danger, #e5534b); }
@media (prefers-reduced-motion: no-preference) {
  .${ADDED}-row, .${ADDED}-error, button.${IN_DIALOG} { animation: ${ADDED}-fade 0.2s ease-out; }
}
@keyframes ${ADDED}-fade { from { opacity: 0; } }
`;

/** Every NetHack text window is a .text-dialog. The discoveries list is told apart by its first line. */
function discoveriesDialog(): HTMLElement | null {
  for (const dialog of document.querySelectorAll<HTMLElement>(".dialog.text-dialog")) {
    const firstLine = dialog.querySelector(".text-body > div");
    if (firstLine?.textContent?.startsWith("Discoveries,")) return dialog;
  }
  return null;
}

function lineElements(dialog: HTMLElement): HTMLElement[] {
  return [...dialog.querySelectorAll<HTMLElement>(".text-body > div")];
}

function listText(lines: HTMLElement[]): string {
  return lines.map((line) => line.textContent ?? "").join("\n");
}

/** A number from the status panel, by its label there: "Ch" or "XL" */
function statusNumber(label: string): number | null {
  for (const stat of document.querySelectorAll(".stats .stat")) {
    const labelElement = stat.querySelector(".stat-label");
    const labelText = labelElement?.textContent ?? "";
    if (labelText.trim() !== label) continue;
    const valueElement = stat.querySelector(".stat-value");
    const valueText = valueElement?.textContent ?? "";
    const value = Number.parseInt(valueText, 10);
    return Number.isNaN(value) ? null : value;
  }
  return null;
}

/** The last word of the status panel's "Neutral human wizard" */
function roleName(): string {
  const summaryElement = document.querySelector(".stats .stats-sub");
  const summary = summaryElement?.textContent ?? "";
  const words = summary.trim().split(" ");
  return words[words.length - 1];
}

function wornLines(): string[] {
  const inventoryLines = [...document.querySelectorAll(".inventory .inv-item .inv-text")];
  const texts = inventoryLines.map((line) => line.textContent ?? "");
  return texts.filter((text) => text.includes("(being worn)"));
}

function shopper(): Shopper {
  return { role: roleName(), level: statusNumber("XL"), worn: wornLines() };
}

function hero(api: DiscoveriesApi): Hero {
  return { charisma: statusNumber("Ch"), sucker: api.chargedAsSucker(shopper()) };
}

function shareText(share: number): string {
  const percent = Math.round(share * 100);
  return percent < 1 ? COPY.underOnePercent : `${percent}%`;
}

/** "enchant weapon  56%", with the name padded so a line's percentages sit in one column */
function rowText(type: PossibleType, odds: LineOdds): string {
  if (odds.types.length === 1 || type.share === null) return type.name;
  const longestName = Math.max(...odds.types.map((other) => other.name.length));
  return `${type.name.padEnd(longestName)}  ${shareText(type.share).padStart(4)}`;
}

function typeRow(type: PossibleType, odds: LineOdds): HTMLAnchorElement {
  const row = document.createElement("a");
  row.href = `${SITE_URL}/${type.path}`;
  row.target = "_blank";
  row.rel = "noopener";
  row.className = `${IN_DIALOG} ${ADDED}-row ${type.lean}`;
  row.textContent = rowText(type, odds);
  return row;
}

/** A line with every price left out says nothing */
function leftOutText(odds: LineOdds): string | null {
  if (odds.leftOut === "noSell") return COPY.ignoredSell;
  if (odds.leftOut === "lowSell" && odds.sell) return COPY.onlyUsedSell(odds.sell.max);
  return null;
}

function leftOutRow(text: string): HTMLElement {
  const row = document.createElement("span");
  row.className = `${IN_DIALOG} ${ADDED}-row left-out`;
  row.textContent = text;
  return row;
}

function writeOdds(lines: HTMLElement[], everyLine: LineOdds[]): void {
  for (const odds of everyLine) {
    const line = lines[odds.index];
    for (const type of odds.types) line.append(typeRow(type, odds));
    const leftOut = leftOutText(odds);
    if (leftOut) line.append(leftOutRow(leftOut));
  }
}

function showError(button: HTMLButtonElement): void {
  const error = document.createElement("span");
  error.className = `${IN_DIALOG} ${ADDED}-error`;
  error.textContent = COPY.failed;
  button.before(error);
}

function discoveriesApi(): Promise<DiscoveriesApi> {
  return import(`${SITE_URL}/api/discoveries.js`);
}

function allOdds(api: DiscoveriesApi, dialog: HTMLElement): LineOdds[] {
  return api.discoveryOdds(listText(lineElements(dialog)), hero(api));
}

async function analyze(dialog: HTMLElement, button: HTMLButtonElement): Promise<void> {
  dialog.querySelector(`.${ADDED}-error`)?.remove();
  button.disabled = true;
  button.textContent = COPY.working;
  try {
    const api = await discoveriesApi();
    writeOdds(lineElements(dialog), allOdds(api, dialog));
    button.hidden = true;
  } catch (error) {
    console.error(error);
    showError(button);
  } finally {
    button.disabled = false;
    button.textContent = COPY.button;
  }
}

/** Shows the button when the list has a line to write under */
async function offerAnalysis(dialog: HTMLElement, button: HTMLButtonElement): Promise<void> {
  try {
    const api = await discoveriesApi();
    button.hidden = allOdds(api, dialog).length === 0;
  } catch (error) {
    console.error(error);
  }
}

function addButton(dialog: HTMLElement): void {
  const button = document.createElement("button");
  button.type = "button";
  button.className = IN_DIALOG;
  button.textContent = COPY.button;
  // Hidden, it still marks the dialog as looked at while the site answers
  button.hidden = true;
  button.addEventListener("click", () => void analyze(dialog, button));
  dialog.querySelector(".dialog-buttons")?.prepend(button);
  void offerAnalysis(dialog, button);
}

/** Runs after every change to the page, its own included, so it changes nothing once the dialog is in order */
function tidyPage(): void {
  const dialog = discoveriesDialog();
  for (const added of document.querySelectorAll(`.${IN_DIALOG}`)) {
    if (!dialog?.contains(added)) added.remove();
  }
  if (dialog && !dialog.querySelector(`button.${IN_DIALOG}`)) addButton(dialog);
}

export function startDiscoveriesButton(): void {
  addStyles(STYLES);
  watchPage(tidyPage);
}
