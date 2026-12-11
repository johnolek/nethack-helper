// A muted note under a message in the feed
import { ADDED, addStyles, FADE, FADE_KEYFRAMES, gameTexts, watchPage } from "./shared";

const NOTE = `${ADDED}-note`;

// --muted is nethack.app's own
const STYLES = `
.${NOTE} { display: block; padding-left: 2ch; color: var(--muted, #9a9a9a); white-space: pre-line; }
@media (prefers-reduced-motion: no-preference) {
  .${NOTE} { animation: ${FADE} 0.2s ease-out; }
}
${FADE_KEYFRAMES}
`;

let stylesAdded = false;

function addStylesOnce(): void {
  if (stylesAdded) return;
  stylesAdded = true;
  addStyles(STYLES);
}

function messageText(message: Element): string {
  const texts = gameTexts(message);
  return texts.map((text) => text.data).join("");
}

function isAtEnd(feed: Element): boolean {
  return feed.scrollHeight - feed.scrollTop - feed.clientHeight < 1;
}

function addNote(message: Element, kind: string, parts: (Node | string)[]): void {
  const note = document.createElement("span");
  note.className = `${ADDED} ${NOTE} ${kind}`;
  note.append(...parts);
  const feed = message.closest(".messages");
  const wasAtEnd = feed !== null && isAtEnd(feed);
  message.append(note);
  // The game scrolled to the end of the newest message before the note was under it
  if (wasAtEnd) feed.scrollTop = feed.scrollHeight;
}

/** The game never changes the text of a message it has drawn, so a message that has its note is left alone */
function tidyMessage(message: Element, kind: string, noteParts: (text: string) => (Node | string)[]): void {
  if (message.querySelector(`.${kind}`)) return;
  const parts = noteParts(messageText(message));
  if (parts.length) addNote(message, kind, parts);
}

/**
 * Keeps a note under every message in the feed that `noteParts` has something to say about
 * @param kind The class of this feature's notes. A message carries one note of each kind.
 * @param noteParts The parts of the note for a message with this text. "\n" starts a new line. None for no note.
 */
export function watchMessageNotes(kind: string, noteParts: (text: string) => (Node | string)[]): void {
  addStylesOnce();
  watchPage(() => {
    for (const message of document.querySelectorAll(".messages .message")) tidyMessage(message, kind, noteParts);
  });
}
