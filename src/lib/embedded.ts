// In another site's frame a page is shown without the menu, the search bar and the notices.
// The frame and the page around it talk by posting these messages.
import type { Shortcut } from "./shortcut";

/** What the framed site posts to the page around it when Escape is pressed */
export const CLOSE_MESSAGE = "pocket-nethack-close";

/** What the page around the frame posts to have the site open its search box */
export const OPEN_SEARCH_MESSAGE = "pocket-nethack-open-search";

/** What the page around the frame posts to have the site close its search box */
export const CLOSE_SEARCH_MESSAGE = "pocket-nethack-close-search";

const ADDRESS = "pocket-nethack-address";
const SHORTCUT = "pocket-nethack-shortcut";
const HERO = "pocket-nethack-hero";

/** Posted by the framed site once it takes messages, and again each time it changes page */
export interface AddressMessage {
  type: typeof ADDRESS;
  /** The page's address from "#/" on */
  hash: string;
}

/** Posted by the page around the frame: the key press that opens search while the frame has the keys */
export interface ShortcutMessage {
  type: typeof SHORTCUT;
  shortcut: Shortcut;
}

/** The hero of the game, as its status panel shows it */
export interface HeroStatus {
  /** Null when the game's status panel shows none */
  armorClass: number | null;
  hitPoints: number | null;
  /** Null while the hero is in another form */
  experienceLevel: number | null;
  /** The depth that sets which monsters are created. Null where the status panel doesn't show that depth. */
  depth: number | null;
  gehennom: boolean;
}

/** Posted by the page around the frame each time it shows a page: the hero of the game it runs */
export interface HeroMessage extends HeroStatus {
  type: typeof HERO;
}

function hasType(data: unknown, type: string): boolean {
  return typeof data === "object" && data !== null && "type" in data && data.type === type;
}

export function addressMessage(hash: string): AddressMessage {
  return { type: ADDRESS, hash };
}

export function isAddressMessage(data: unknown): data is AddressMessage {
  return hasType(data, ADDRESS);
}

export function shortcutMessage(shortcut: Shortcut): ShortcutMessage {
  return { type: SHORTCUT, shortcut };
}

export function isShortcutMessage(data: unknown): data is ShortcutMessage {
  return hasType(data, SHORTCUT);
}

export function heroMessage(heroStatus: HeroStatus): HeroMessage {
  return { type: HERO, ...heroStatus };
}

export function isHeroMessage(data: unknown): data is HeroMessage {
  return hasType(data, HERO);
}

export function isEmbedded(): boolean {
  return window.self !== window.top;
}

export function postToParent(message: unknown): void {
  // Any site may frame a page, so the message goes to whichever one did
  window.parent.postMessage(message, "*");
}
