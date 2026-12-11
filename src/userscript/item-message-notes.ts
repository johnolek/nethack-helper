// Under each message in the feed that an item prints, names the items that print it and how they do
import { watchMessageNotes } from "./message-notes";
import { openPage } from "./page-modal";
import { ADDED, addStyles, apiAddress } from "./shared";

const COPY = {
  /** Between the names of items that print the line the same way: "wand of sleep, wand of death" */
  betweenNames: ", ",
  /** Between the names and how those items print the line: "potion of water · Drink, cursed" */
  beforeLabel: " · ",
};

const ITEM_NOTE = `${ADDED}-item-note`;
const ITEM_LINK = `${ADDED}-item-link`;

const STYLES = `
.${ITEM_LINK} { text-decoration: underline; cursor: pointer; }
`;

type MessagesApi = typeof import("../api/messages");
type ItemPrinting = ReturnType<MessagesApi["itemsPrinting"]>[number];

// The name takes no keyboard focus, so the Return key stays with the game
function itemLink(printing: ItemPrinting): HTMLElement {
  const link = document.createElement("span");
  link.className = ITEM_LINK;
  link.dataset.path = printing.path;
  link.textContent = printing.name;
  return link;
}

type NotePart = Node | string;

function separated(groups: NotePart[][], separator: string): NotePart[] {
  return groups.flatMap((group, index) => (index ? [separator, ...group] : group));
}

/** The items that print the line in one way, then the way: "wand of sleep, wand of death · Engrave" */
function labelLine(printings: ItemPrinting[]): NotePart[] {
  const links = printings.map((printing) => [itemLink(printing)]);
  return [...separated(links, COPY.betweenNames), COPY.beforeLabel + printings[0].label];
}

// exerchk() in src/attrib.c prints "You feel tough!" for an ability gained or lost by exercise,
// the line a potion also prints, and always follows it with one of these
const EXERCISE_REASON = /^You (must have been|haven't been) /;

/** One line for each way the text is printed, or nothing when no item prints it */
function noteParts(text: string, nextText: string, api: MessagesApi): NotePart[] {
  if (EXERCISE_REASON.test(nextText)) return [];
  const printings = api.itemsPrinting(text);
  const labels = new Set(printings.map((printing) => printing.label));
  const lines = [...labels].map((label) => labelLine(printings.filter((printing) => printing.label === label)));
  return separated(lines, "\n");
}

function openClickedItem(event: MouseEvent): void {
  const link = event.target instanceof Element ? event.target.closest<HTMLElement>(`.${ITEM_LINK}`) : null;
  const path = link?.dataset.path;
  if (!path) return;
  // The game handles a click on a pinned message itself
  event.stopPropagation();
  openPage(path);
}

export async function startItemMessageNotes(): Promise<void> {
  let api: MessagesApi;
  try {
    api = await import(apiAddress("messages"));
  } catch (error) {
    console.error(error);
    return;
  }
  addStyles(STYLES);
  watchMessageNotes(ITEM_NOTE, (text, nextText) => noteParts(text, nextText, api));
  document.addEventListener("click", openClickedItem, true);
}
