// Published at api/messages.js for pages on other sites to import
import { itemMessages, messageLabel } from "../lib/item-tells";
import { fullName, isListedItem, itemHref, OBJECTS } from "../lib/objects";
import { closestPatterns, linePattern, type LinePattern } from "../lib/printed-line";

export interface ItemPrinting {
  /** The item's full name, such as "scroll of confuse monster" */
  name: string;
  /** The item's address on this site, from "#/" on */
  path: string;
  /** How the line comes about, such as "Drink, cursed" */
  label: string;
  /** How the item is used, such as "Drink": the label without what else is true */
  use: string;
  /** What the item's page says of the line, or null when it says nothing */
  what: string | null;
}

function printings(): Map<LinePattern, ItemPrinting> {
  const byPattern = new Map<LinePattern, ItemPrinting>();
  for (const object of OBJECTS) {
    if (!isListedItem(object)) continue;
    for (const message of itemMessages(object)) {
      const pattern = linePattern(message.msg);
      if (!pattern) continue;
      byPattern.set(pattern, {
        name: fullName(object),
        path: itemHref(object),
        label: messageLabel(message),
        use: message.use,
        what: message.what ?? null,
      });
    }
  }
  return byPattern;
}

const PRINTINGS = printings();
const PATTERNS = [...PRINTINGS.keys()];

/** The items that print this line of the game's messages, each with how. An item is listed once for each way. */
export function itemsPrinting(line: string): ItemPrinting[] {
  return closestPatterns(line, PATTERNS).map((pattern) => PRINTINGS.get(pattern)!);
}
