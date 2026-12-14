// Underlines the monster names in the message feed. A click on one opens that monster's page over the game.
import { isOn } from "./feature-switches";
import { openPage } from "./page-modal";
import { ADDED, addStyles, gameTexts, loaded, namesApi, watchPage, type NameLink, type NamesApi } from "./shared";

const HIGHLIGHT = `${ADDED}-monster`;
const OVER_NAME = `${ADDED}-over-name`;

const STYLES = `
::highlight(${HIGHLIGHT}) { text-decoration: underline; }
.${OVER_NAME} .messages { cursor: pointer; }
`;

// The game's framework owns the feed's nodes and stops updating one that was replaced,
// so a name is a range over the game's own text
let nameRanges: NameLink[] = [];

function messageTexts(): Text[] {
  const feed = document.querySelector(".messages");
  return feed ? gameTexts(feed) : [];
}

function nameRangesIn(text: Text, api: NamesApi): NameLink[] {
  return api.monsterNamesIn(text.data).map((name) => {
    const range = new Range();
    range.setStart(text, name.start);
    range.setEnd(text, name.end);
    return { range, path: name.path };
  });
}

function markNames(api: NamesApi): void {
  const texts = isOn("monsterNames") ? messageTexts() : [];
  nameRanges = texts.flatMap((text) => nameRangesIn(text, api));
  const ranges = nameRanges.map((name) => name.range);
  CSS.highlights.set(HIGHLIGHT, new Highlight(...ranges));
}

function isUnderPointer(range: Range, event: MouseEvent): boolean {
  for (const box of range.getClientRects()) {
    if (box.left <= event.clientX && event.clientX <= box.right && box.top <= event.clientY && event.clientY <= box.bottom) return true;
  }
  return false;
}

function nameUnderPointer(event: MouseEvent): NameLink | null {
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

export function monsterNameLinks(): NameLink[] {
  return nameRanges;
}

export async function startMonsterNames(): Promise<void> {
  if (!("highlights" in CSS)) return;
  const api = await loaded(namesApi);
  if (!api) return;
  addStyles(STYLES);
  watchPage(() => markNames(api));
  document.addEventListener("click", openClickedName, true);
  document.addEventListener("mousemove", showPointerOverName);
}
