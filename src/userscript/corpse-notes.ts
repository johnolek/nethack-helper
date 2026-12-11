// Under each message in the feed that names a corpse, says what eating that corpse does
import { messageText, watchMessageNotes } from "./message-notes";
import { ADDED, namesApi, type NamesApi } from "./shared";

const CORPSE_NOTE = `${ADDED}-corpse-note`;

/** One line for each different note, or nothing when the message names no corpse */
function noteParts(text: string, api: NamesApi): string[] {
  const notes = api.corpsesIn(text).map((corpse) => corpse.note);
  const lines = [...new Set(notes)].join("\n");
  return lines ? [lines] : [];
}

export async function startCorpseNotes(): Promise<void> {
  let api: NamesApi;
  try {
    api = await namesApi();
  } catch (error) {
    console.error(error);
    return;
  }
  watchMessageNotes(CORPSE_NOTE, (message) => noteParts(messageText(message), api));
}
