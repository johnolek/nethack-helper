// Under each message in the feed that the player's use of an item prints, names the items that print it that way
import { isOn } from "./feature-switches";
import { itemUsesUnderWay, startFollowingItemUses } from "./item-use";
import { messageText, nextMessageText, watchMessageNotes } from "./message-notes";
import { openPage } from "./page-modal";
import type { ItemPrinting } from "../api/messages";
import { ADDED, addStyles, loaded, messagesApi, type MessagesApi, type NameLink } from "./shared";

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

// exerchk() in src/attrib.c runs as each turn ends, so its "You feel tough!" for an ability gained or lost
// by exercise can follow a potion drunk that turn. It is always followed by one of these.
const EXERCISE_REASON = /^You (must have been|haven't been) /;

// A message keeps the uses that were under way when it was first seen
const usesWhenPrinted = new WeakMap<Element, string[]>();

/** One line for each way the message's uses print it, or nothing when none does */
function noteParts(message: Element, api: MessagesApi): NotePart[] {
  if (!usesWhenPrinted.has(message)) usesWhenPrinted.set(message, itemUsesUnderWay());
  const uses = usesWhenPrinted.get(message) ?? [];
  if (!isOn("itemMessageNotes")) return [];
  if (EXERCISE_REASON.test(nextMessageText(message))) return [];
  const text = messageText(message);
  const printings = api.itemsPrinting(text).filter((printing) => uses.includes(printing.use));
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

function nameLink(link: HTMLElement): NameLink {
  const range = new Range();
  range.selectNodeContents(link);
  return { range, path: link.dataset.path ?? "" };
}

export function itemNameLinks(): NameLink[] {
  const links = document.querySelectorAll<HTMLElement>(`.messages .${ITEM_LINK}`);
  return [...links].map(nameLink);
}

export async function startItemMessageNotes(): Promise<void> {
  startFollowingItemUses();
  const api = await loaded(messagesApi);
  if (!api) return;
  addStyles(STYLES);
  watchMessageNotes(ITEM_NOTE, (message) => noteParts(message, api));
  document.addEventListener("click", openClickedItem, true);
}
