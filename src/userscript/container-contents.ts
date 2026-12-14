// Remembers what the game listed inside a container when the player looked into it
import type { ListedContents } from "../api/weights";
import { lineElements } from "./discoveries-list";
import { lineText } from "./item-rows";
import type { WeightsApi } from "./shared";

// The latest list for each container name
const listedByContainer = new Map<string, ListedContents>();

/** Keeps the list of a look into a container while the game shows one */
export function rememberListedContents(api: WeightsApi): void {
  for (const dialog of document.querySelectorAll<HTMLElement>(".dialog.text-dialog")) {
    const lines = lineElements(dialog).map(lineText);
    const listed = api.readContentsList(lines);
    if (listed) listedByContainer.set(listed.container, listed);
  }
}

export function listedContents(): ListedContents[] {
  return [...listedByContainer.values()];
}
