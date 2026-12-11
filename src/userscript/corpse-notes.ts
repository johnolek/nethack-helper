// Under each message in the feed that names a corpse, says what eating that corpse does
import { ADDED, addStyles, FADE, FADE_KEYFRAMES, gameTexts, namesApi, watchPage, type NamesApi } from "./shared";

const NOTE = `${ADDED}-corpse-note`;

// --muted is nethack.app's own
const STYLES = `
.${NOTE} { display: block; padding-left: 2ch; color: var(--muted, #9a9a9a); white-space: pre-line; }
@media (prefers-reduced-motion: no-preference) {
  .${NOTE} { animation: ${FADE} 0.2s ease-out; }
}
${FADE_KEYFRAMES}
`;

function messageText(message: Element): string {
  const texts = gameTexts(message);
  return texts.map((text) => text.data).join("");
}

/** One line for each different note, or "" when the message names no corpse */
function notesText(text: string, api: NamesApi): string {
  const notes = api.corpsesIn(text).map((corpse) => corpse.note);
  return [...new Set(notes)].join("\n");
}

function addNote(message: Element, notes: string): void {
  const note = document.createElement("span");
  note.className = `${ADDED} ${NOTE}`;
  note.textContent = notes;
  message.append(note);
}

/** The game never changes the text of a message it has drawn, so a message that has its note is left alone */
function tidyMessage(message: Element, api: NamesApi): void {
  if (message.querySelector(`.${NOTE}`)) return;
  const notes = notesText(messageText(message), api);
  if (notes) addNote(message, notes);
}

function tidyMessages(api: NamesApi): void {
  for (const message of document.querySelectorAll(".messages .message")) tidyMessage(message, api);
}

export async function startCorpseNotes(): Promise<void> {
  let api: NamesApi;
  try {
    api = await namesApi();
  } catch (error) {
    console.error(error);
    return;
  }
  addStyles(STYLES);
  watchPage(() => tidyMessages(api));
}
