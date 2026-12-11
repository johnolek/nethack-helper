// Tells from the game's dialogs which use of an item the player's command is

// Each list holds `use` values of the messages in src/data/item-notes.ts
const DRINK = ["Drink", "Drink or vapors"];
const READ = ["Read"];
const ENGRAVE = ["Engrave"];
const DROP = ["Drop in a sink"];
const PUT_ON = ["Put on"];
const ZAP = ["Zap", "Zap a monster", "Zap upward", "Zap yourself"];
// A thrown potion that breaks beside the hero gives off its vapors
const THROW = ["Vapors", "Drink or vapors"];

// getobj() in src/invent.c asks "What do you want to <word>?"
// menu_drop() in src/do.c asks "What would you like to drop?"
const USES_BY_QUESTION: Record<string, string[]> = {
  "What do you want to drink?": DRINK,
  "What do you want to read?": READ,
  "What do you want to write with?": ENGRAVE,
  "What do you want to drop?": DROP,
  "What do you want to put on?": PUT_ON,
  "What do you want to wear?": PUT_ON,
  "What do you want to zap?": ZAP,
  "What do you want to throw?": THROW,
  "What would you like to drop?": DROP,
};

// itemactions() in src/iactions.c gives each entry of "Do what with the potion?" its command's letter
const ITEM_MENU_TITLE = /^Do what with .+\?$/;
const USES_BY_ITEM_MENU_LETTER: Record<string, string[]> = {
  q: DRINK,
  r: READ,
  E: ENGRAVE,
  d: DROP,
  P: PUT_ON,
  W: PUT_ON,
  z: ZAP,
  t: THROW,
  f: THROW,
};

/**
 * The uses an answer in one of the game's dialogs starts, or null when it starts none
 * @param title The dialog's title
 * @param letter The key pressed, or the letter of the entry pressed. Null for neither.
 */
export function usesStarted(title: string, letter: string | null): string[] | null {
  const asked = USES_BY_QUESTION[title];
  if (asked) return asked;
  if (!ITEM_MENU_TITLE.test(title) || letter === null) return null;
  return USES_BY_ITEM_MENU_LETTER[letter] ?? null;
}

let usesUnderWay: string[] = [];

/** The uses of the command the game is carrying out. None when the command uses no item. */
export function itemUsesUnderWay(): string[] {
  return usesUnderWay;
}

function pressedLetter(event: Event): string | null {
  if (event instanceof KeyboardEvent) return event.key;
  const entry = event.target instanceof Element ? event.target.closest(".menu-item") : null;
  const letter = entry?.querySelector(".inv-letter");
  return letter?.textContent ?? null;
}

function followInput(event: Event): void {
  const dialog = document.querySelector(".dialog-backdrop");
  // A key or press that arrives with no dialog open is the player's next command, or picks a square of the map.
  // The game asks for everything else a command needs in a dialog.
  if (!dialog) {
    usesUnderWay = [];
    return;
  }
  const title = dialog.querySelector(".dialog-title");
  const uses = usesStarted(title?.textContent ?? "", pressedLetter(event));
  if (uses) usesUnderWay = uses;
}

export function startFollowingItemUses(): void {
  // The game stops a key at the window while a dialog is open
  // pointerdown comes before the game acts on a press
  for (const type of ["keydown", "pointerdown"] as const) window.addEventListener(type, followInput, true);
}
