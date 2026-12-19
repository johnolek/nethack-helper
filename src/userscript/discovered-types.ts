// Keeps the game's discoveries list as it was last read, and reads it again when the items it is wanted for change
import { isGameFree, readDiscoveriesList } from "./discoveries-list";

// A failed read is tried again after this long
const RETRY_AFTER_MS = 2000;
// An automatic read waits until the player has pressed no key and clicked nothing for this long
const IDLE_MS = 400;
const MAX_FAILED_READS = 3;

let listText: string | null = null;
// The inventory lines the list was last read for, one to a line
let readFor: string | null = null;
let retryAtMs = 0;
let readingList = false;
let lastInputAtMs = 0;
let watchingInput = false;
let recheckWaiting = false;
let failedReads = 0;
const tidies: (() => void)[] = [];

/** The discoveries list as last read. Null before the first read. */
export function latestList(): string | null {
  return listText;
}

/** @param tidy Runs once a fresh list is in, and once a failed read can be tried again */
export function tidyOnListRead(tidy: () => void): void {
  tidies.push(tidy);
}

function tidyAll(): void {
  for (const tidy of tidies) tidy();
}

function noteInput(): void {
  lastInputAtMs = Date.now();
}

function watchInput(): void {
  if (watchingInput) return;
  window.addEventListener("keydown", noteInput, true);
  window.addEventListener("pointerdown", noteInput, true);
  watchingInput = true;
}

function isPlayerIdle(): boolean {
  return Date.now() - lastInputAtMs >= IDLE_MS;
}

function recheck(): void {
  recheckWaiting = false;
  tidyAll();
}

function recheckAfter(delayMs: number): void {
  if (recheckWaiting) return;
  recheckWaiting = true;
  setTimeout(recheck, delayMs);
}

function hasGivenUp(): boolean {
  return failedReads >= MAX_FAILED_READS;
}

function countFailedRead(): void {
  failedReads += 1;
  if (hasGivenUp()) console.warn("Pocket NetHack could not read the discoveries list and stops trying until the page loads again");
}

async function readFreshList(wantedFor: string): Promise<void> {
  readingList = true;
  let text: string | null;
  try {
    text = await readDiscoveriesList();
  } finally {
    readingList = false;
  }
  if (text === null) {
    countFailedRead();
    retryAtMs = Date.now() + RETRY_AFTER_MS;
    // The page may not change again before the retry is due
    setTimeout(tidyAll, RETRY_AFTER_MS);
    return;
  }
  failedReads = 0;
  listText = text;
  readFor = wantedFor;
  tidyAll();
}

/**
 * Reads the list again when the lines it is wanted for are not the ones it was last read for
 * @param lines The inventory as it stands, or nothing when no item in it needs the list
 */
export function keepListCurrent(lines: string[]): void {
  watchInput();
  const wantedFor = lines.join("\n");
  if (hasGivenUp() || !lines.length || wantedFor === readFor || readingList || Date.now() < retryAtMs) return;
  if (!isGameFree()) {
    // The game waiting for a command again changes only an attribute, which no tidy is run for
    recheckAfter(RETRY_AFTER_MS);
    return;
  }
  if (!isPlayerIdle()) {
    recheckAfter(IDLE_MS);
    return;
  }
  void readFreshList(wantedFor);
}
