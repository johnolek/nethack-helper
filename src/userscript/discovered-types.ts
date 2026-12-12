// Keeps the game's discoveries list as it was last read, and reads it again when the items it is wanted for change
import { readDiscoveriesList } from "./discoveries-list";

// A read the game refused is tried again after this long
const RETRY_AFTER_MS = 2000;

let listText: string | null = null;
// The inventory lines the list was last read for, one to a line
let readFor: string | null = null;
let retryAtMs = 0;
let readingList = false;

/** The discoveries list as last read. Null before the first read. */
export function latestList(): string | null {
  return listText;
}

async function readFreshList(wantedFor: string, onRead: () => void): Promise<void> {
  readingList = true;
  let text: string | null;
  try {
    text = await readDiscoveriesList();
  } finally {
    readingList = false;
  }
  // The game is busy with a dialog or a question
  if (text === null) {
    retryAtMs = Date.now() + RETRY_AFTER_MS;
    return;
  }
  listText = text;
  readFor = wantedFor;
  onRead();
}

/**
 * Reads the list again when the lines it is wanted for are not the ones it was last read for
 * @param lines The inventory as it stands, or nothing when no item in it needs the list
 * @param onRead Runs once a fresh list is in
 */
export function keepListCurrent(lines: string[], onRead: () => void): void {
  const wantedFor = lines.join("\n");
  if (!lines.length || wantedFor === readFor || readingList || Date.now() < retryAtMs) return;
  void readFreshList(wantedFor, onRead);
}
