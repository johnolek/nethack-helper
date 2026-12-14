// Keeps the game's discoveries list as it was last read, and reads it again when the items it is wanted for change
import { readDiscoveriesList } from "./discoveries-list";

// A read the game refused is tried again after this long
const RETRY_AFTER_MS = 2000;

let listText: string | null = null;
// The inventory lines the list was last read for, one to a line
let readFor: string | null = null;
let retryAtMs = 0;
let readingList = false;
const tidies: (() => void)[] = [];

/** The discoveries list as last read. Null before the first read. */
export function latestList(): string | null {
  return listText;
}

/** @param tidy Runs once a fresh list is in, and once a refused read can be tried again */
export function tidyOnListRead(tidy: () => void): void {
  tidies.push(tidy);
}

function tidyAll(): void {
  for (const tidy of tidies) tidy();
}

async function readFreshList(wantedFor: string): Promise<void> {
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
    // The page may not change again before the game is free
    setTimeout(tidyAll, RETRY_AFTER_MS);
    return;
  }
  listText = text;
  readFor = wantedFor;
  tidyAll();
}

/**
 * Reads the list again when the lines it is wanted for are not the ones it was last read for
 * @param lines The inventory as it stands, or nothing when no item in it needs the list
 */
export function keepListCurrent(lines: string[]): void {
  const wantedFor = lines.join("\n");
  if (!lines.length || wantedFor === readFor || readingList || Date.now() < retryAtMs) return;
  void readFreshList(wantedFor);
}
