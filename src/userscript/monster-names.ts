// Underlines the monster names in the message feed. A click on one opens that monster's page over the game.
import { openPage } from "./page-modal";
import { ADDED, addStyles, SITE_URL, watchPage } from "./shared";

type NamesApi = typeof import("../api/names");

const HIGHLIGHT = `${ADDED}-monster`;
const OVER_NAME = `${ADDED}-over-name`;

const STYLES = `
::highlight(${HIGHLIGHT}) { text-decoration: underline; }
.${OVER_NAME} .messages { cursor: pointer; }
`;

interface NameRange {
  range: Range;
  /** The monster's address on the site, from "#/" on */
  path: string;
}

// The game's framework owns the feed's nodes and stops updating one that was replaced,
// so a name is a range over the game's own text
let nameRanges: NameRange[] = [];

function messageTexts(): Text[] {
  const feed = document.querySelector(".messages");
  if (!feed) return [];
  const texts: Text[] = [];
  const walker = document.createTreeWalker(feed, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  return texts;
}

function nameRangesIn(text: Text, api: NamesApi): NameRange[] {
  return api.monsterNamesIn(text.data).map((name) => {
    const range = new Range();
    range.setStart(text, name.start);
    range.setEnd(text, name.end);
    return { range, path: name.path };
  });
}

function markNames(api: NamesApi): void {
  nameRanges = messageTexts().flatMap((text) => nameRangesIn(text, api));
  const ranges = nameRanges.map((name) => name.range);
  CSS.highlights.set(HIGHLIGHT, new Highlight(...ranges));
}

function isUnderPointer(range: Range, event: MouseEvent): boolean {
  for (const box of range.getClientRects()) {
    if (box.left <= event.clientX && event.clientX <= box.right && box.top <= event.clientY && event.clientY <= box.bottom) return true;
  }
  return false;
}

function nameUnderPointer(event: MouseEvent): NameRange | null {
  const message = event.target instanceof Element ? event.target.closest(".messages .message") : null;
  if (!message) return null;
  const inMessage = nameRanges.filter((name) => message.contains(name.range.startContainer));
  return inMessage.find((name) => isUnderPointer(name.range, event)) ?? null;
}

function openClickedName(event: MouseEvent): void {
  const name = nameUnderPointer(event);
  if (!name) return;
  // The game handles a click on a pinned message itself
  event.stopPropagation();
  openPage(name.path);
}

function showPointerOverName(event: MouseEvent): void {
  document.documentElement.classList.toggle(OVER_NAME, nameUnderPointer(event) !== null);
}

export async function startMonsterNames(): Promise<void> {
  if (!("highlights" in CSS)) return;
  let api: NamesApi;
  try {
    api = await import(`${SITE_URL}/api/names.js`);
  } catch (error) {
    console.error(error);
    return;
  }
  addStyles(STYLES);
  watchPage(() => markNames(api));
  document.addEventListener("click", openClickedName, true);
  document.addEventListener("mousemove", showPointerOverName);
}
