// Finds the newest monster or item name the script links in the message feed
import { itemNameLinks } from "./item-message-notes";
import { monsterNameLinks } from "./monster-names";
import type { NameLink } from "./shared";

function isLater(link: NameLink, other: NameLink): boolean {
  return link.range.compareBoundaryPoints(Range.START_TO_START, other.range) > 0;
}

/** The feed lists the oldest message first */
export function newestNameLink(): NameLink | null {
  const links = [...monsterNameLinks(), ...itemNameLinks()];
  let newest: NameLink | null = null;
  for (const link of links) {
    if (!newest || isLater(link, newest)) newest = link;
  }
  return newest;
}
