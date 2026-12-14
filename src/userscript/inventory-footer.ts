// The line under the inventory sidebar's rows. Each feature that writes on it keeps its own span there.
import { ADDED, addStyles } from "./shared";

const FOOTER = `${ADDED}-inventory-footer`;

// --muted, --mono and --border are nethack.app's own
const STYLES = `
.${FOOTER} {
  display: flex; gap: 1ch; flex: none; padding: 4px 12px; border-top: 1px solid var(--border, #3a3a3a);
  font: calc(11px * var(--text-scale, 1)) var(--mono, monospace); color: var(--muted, #9a9a9a);
}
.${FOOTER}:empty { display: none; }
`;

let stylesAdded = false;

function addFooter(list: Element): HTMLElement {
  if (!stylesAdded) addStyles(STYLES);
  stylesAdded = true;
  const footer = document.createElement("div");
  footer.className = `${ADDED} ${FOOTER}`;
  list.after(footer);
  return footer;
}

/** Null while the page has no inventory sidebar */
export function inventoryFooter(): HTMLElement | null {
  const list = document.querySelector(".inventory .inv-list");
  if (!list) return null;
  return document.querySelector<HTMLElement>(`.${FOOTER}`) ?? addFooter(list);
}
