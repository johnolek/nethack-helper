// The line under the inventory sidebar shows how many inventory letters are free
import { isOn } from "./feature-switches";
import { inventoryFooter } from "./inventory-footer";
import { ADDED, addStyles, FADE, FADE_KEYFRAMES, watchPage } from "./shared";

const COPY = {
  slots: (free: number) => (free === 1 ? "1 slot" : `${free} slots`),
  title: (free: number) => `${COPY.slots(free)} available out of ${LETTER_COUNT}`,
};

// invlet_basic in include/hack.h: a-z and A-Z. Gold takes $ and the overflow slot is #.
const LETTER_COUNT = 52;
const LETTER = /^[a-zA-Z]$/;

const SLOTS = `${ADDED}-slots`;
const FULL = `${SLOTS}-full`;

// --danger is nethack.app's own
const STYLES = `
.${FULL} { color: var(--danger, #e5534b); }
@media (prefers-reduced-motion: no-preference) {
  .${SLOTS} { animation: ${FADE} 0.2s ease-out; }
}
${FADE_KEYFRAMES}
`;

function usedLetters(): number {
  const letterElements = [...document.querySelectorAll(".inventory .inv-item .inv-letter")];
  const letters = letterElements.map((letter) => letter.textContent ?? "");
  return new Set(letters.filter((letter) => LETTER.test(letter))).size;
}

function addSlots(footer: Element): HTMLElement {
  const slots = document.createElement("span");
  slots.className = `${ADDED} ${SLOTS}`;
  footer.prepend(slots);
  return slots;
}

/** Runs after every change to the page, its own included. It must change nothing once the count is in order. */
function tidySlots(): void {
  const footer = inventoryFooter();
  if (!footer) return;
  if (!isOn("inventorySlots")) {
    footer.querySelector(`.${SLOTS}`)?.remove();
    return;
  }
  const free = Math.max(0, LETTER_COUNT - usedLetters());
  const slots = footer.querySelector<HTMLElement>(`.${SLOTS}`) ?? addSlots(footer);
  const wanted = COPY.slots(free);
  if (slots.textContent !== wanted) slots.textContent = wanted;
  const title = COPY.title(free);
  if (slots.title !== title) slots.title = title;
  slots.classList.toggle(FULL, free === 0);
}

export function startInventorySlots(): void {
  addStyles(STYLES);
  watchPage(tidySlots);
}
