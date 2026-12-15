// A box above the discoveries list (the \ command) that hides the lines without the text typed in it
import { discoveriesDialog, isReadingList, lineElements } from "./discoveries-list";
import { isOn } from "./feature-switches";
import { ADDED, addStyles, FADE, FADE_KEYFRAMES, watchPage } from "./shared";

const COPY = {
  placeholder: "Filter",
};

const FILTER = `${ADDED}-discoveries-filter`;
const FILTERED_OUT = `${ADDED}-filtered-out`;

// Outranks the flex display item-rows.ts gives a line it writes into
const STYLES = `
.text-dialog .text-body > div.${FILTERED_OUT} { display: none; }
@media (prefers-reduced-motion: no-preference) {
  .${FILTER} { animation: ${FADE} 0.2s ease-out; }
}
${FADE_KEYFRAMES}
`;

// The "Discoveries, ..." line and the blank line under it
const TITLE_LINES = 2;
// dodiscovered() in src/o_init.c starts an item's line with two spaces, or "* " for one known from the start
const ITEM_LINE = /^[ *] /;

/**
 * @param texts Each line of the list, with the rows "Analyze items" wrote under it
 * @returns Whether each line shows: an item line containing the typed text, ignoring case, and the heading over one
 */
export function shownLines(texts: string[], typed: string): boolean[] {
  const wanted = typed.toLowerCase();
  const shown = texts.map((text, index) => index < TITLE_LINES || (ITEM_LINE.test(text) && text.toLowerCase().includes(wanted)));
  let heading = -1;
  texts.forEach((text, index) => {
    if (index < TITLE_LINES) return;
    if (!ITEM_LINE.test(text)) heading = index;
    else if (shown[index] && heading >= 0) shown[heading] = true;
  });
  return shown;
}

function showMatches(dialog: HTMLElement, typed: string): void {
  const lines = lineElements(dialog);
  const texts = lines.map((line) => line.textContent ?? "");
  const shown = shownLines(texts, typed);
  lines.forEach((line, index) => line.classList.toggle(FILTERED_OUT, !shown[index]));
}

/** Other features count the lines in .text-body. The box sits above it, outside it. */
function addFilter(dialog: HTMLElement): HTMLInputElement {
  const filter = document.createElement("input");
  filter.type = "text";
  filter.className = `${ADDED} ${FILTER}`;
  filter.placeholder = COPY.placeholder;
  filter.setAttribute("aria-label", COPY.placeholder);
  filter.autocomplete = "off";
  filter.spellcheck = false;
  filter.addEventListener("input", () => showMatches(dialog, filter.value));
  dialog.prepend(filter);
  filter.focus();
  return filter;
}

/** Runs after every change to the page. Rows "Analyze items" writes after typing get filtered too. */
function tidyPage(): void {
  const dialog = isOn("discoveriesFilter") && !isReadingList() ? discoveriesDialog() : null;
  for (const filter of document.querySelectorAll(`.${FILTER}`)) {
    if (!dialog?.contains(filter)) filter.remove();
  }
  if (!dialog) return;
  const filter = dialog.querySelector<HTMLInputElement>(`.${FILTER}`) ?? addFilter(dialog);
  showMatches(dialog, filter.value);
}

/** The browser still types the key into the box. Esc reaches the list and closes it. */
function keepKeyFromGame(event: KeyboardEvent): void {
  const inFilter = event.target instanceof Element && event.target.classList.contains(FILTER);
  if (!inFilter || event.key === "Escape") return;
  event.stopImmediatePropagation();
}

/**
 * Must run before the game opens the list. TextDialog.vue listens for keys on the window from then on.
 * Listeners on one target run in the order they were added.
 */
export function startDiscoveriesFilter(): void {
  addStyles(STYLES);
  for (const type of ["keydown", "keyup", "keypress"] as const) window.addEventListener(type, keepKeyFromGame, true);
  watchPage(tidyPage);
}
