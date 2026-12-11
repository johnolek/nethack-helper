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

/** The text of the message the game printed after this one, or "" for the newest */
function nextMessageText(message: Element): string {
  const next = message.nextElementSibling;
  return next?.matches(".message") ? messageText(next) : "";
}

/** A later message can take a note away, so a message is judged again on every pass */
function tidyMessage(message: Element, kind: string, noteParts: NoteParts): void {
  const note = message.querySelector(`.${kind}`);
  const parts = noteParts(messageText(message), nextMessageText(message));
  if (!note && parts.length) addNote(message, kind, parts);
  if (note && !parts.length) note.remove();
}

/**
 * The parts of the note for a message. "\n" starts a new line. None for no note.
 * @param text The message
 * @param nextText The message printed after it, or "" for the newest
 */
export type NoteParts = (text: string, nextText: string) => (Node | string)[];

/**
 * Keeps a note under every message in the feed that `noteParts` has something to say about
 * @param kind The class of this feature's notes. A message carries one note of each kind.
 */
export function watchMessageNotes(kind: string, noteParts: NoteParts): void {
  addStylesOnce();
  watchPage(() => {
    for (const message of document.querySelectorAll(".messages .message")) tidyMessage(message, kind, noteParts);
  });
}
