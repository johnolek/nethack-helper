// Remembers what the game listed inside a container when the player looked into it
import type { WeightsApi } from "./inventory-weights";

// By the container's inventory line at the time. A line that changes no longer has contents here.
const contentsByLine = new Map<string, string[]>();

function itemText(item: Element): string {
  // A wide list splits an item's text into fields
  const fields = [...item.querySelectorAll(".menu-text, .menu-field")];
  const texts = fields.map((field) => field.textContent ?? "");
  return texts.join(" ").trim();
}

/** Keeps the items of a "Contents of ..." list while the game shows one */
export function rememberListedContents(api: WeightsApi): void {
  for (const dialog of document.querySelectorAll(".dialog.menu-dialog")) {
    const title = dialog.querySelector(".dialog-title");
    const containerLine = api.listedContainer(title?.textContent ?? "");
    if (containerLine === null) continue;
    const items = [...dialog.querySelectorAll(".menu-item")];
    contentsByLine.set(containerLine, items.map(itemText));
  }
}

/**
 * What was listed inside the container on an inventory line
 * @returns Null when nothing was listed for the line, or two rows read the same and can't be told apart
 */
export function rememberedContents(line: string, inventoryLines: string[]): string[] | null {
  const sameLines = inventoryLines.filter((other) => other === line);
  if (sameLines.length !== 1) return null;
  return contentsByLine.get(line) ?? null;
}
