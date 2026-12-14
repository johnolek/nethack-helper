// Under each message in the feed that names a corpse, says what eating that corpse does
import { isOn } from "./feature-switches";
import { messageText, watchMessageNotes } from "./message-notes";
import { ADDED, loaded, namesApi, type NamesApi } from "./shared";

const CORPSE_NOTE = `${ADDED}-corpse-note`;

/** One line for each different note, or nothing when the message names no corpse */
function noteParts(text: string, api: NamesApi): string[] {
  if (!isOn("corpseNotes")) return [];
  const notes = api.corpsesIn(text).map((corpse) => corpse.note);
  const lines = [...new Set(notes)].join("\n");
  return lines ? [lines] : [];
}

export async function startCorpseNotes(): Promise<void> {
  const api = await loaded(namesApi);
  if (!api) return;
  watchMessageNotes(CORPSE_NOTE, (message) => noteParts(messageText(message), api));
}
