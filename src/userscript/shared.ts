// What the userscript's features share

// The build puts the site's address in place of this name
declare const POCKET_NETHACK_URL: string;
export const SITE_URL = POCKET_NETHACK_URL;

// The build puts its own version in place of this name
declare const BUILD_VERSION: string;

/**
 * Where an API module of the site is. The site's cache keeps a module for hours after a deploy,
 * and the version makes each build of this script ask for its own copy.
 */
export function apiAddress(name: string): string {
  return `${SITE_URL}/api/${name}.js?v=${BUILD_VERSION}`;
}

export type NamesApi = typeof import("../api/names");

export function namesApi(): Promise<NamesApi> {
  return import(apiAddress("names"));
}

// Every element this script adds to the page carries this class
export const ADDED = "pocket-nethack";

// An element that appears in answer to something fades in with this animation
export const FADE = `${ADDED}-fade`;
export const FADE_KEYFRAMES = `@keyframes ${FADE} { from { opacity: 0; } }`;

/** "80" or "80-100" */
export function rangeText(range: { min: number; max: number }): string {
  return range.max > range.min ? `${range.min}-${range.max}` : `${range.min}`;
}

/** The text nodes the game put under the element, in order */
export function gameTexts(root: Element): Text[] {
  const texts: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode as Text;
    if (!text.parentElement?.closest(`.${ADDED}`)) texts.push(text);
  }
  return texts;
}

export function addStyles(styles: string): void {
  const style = document.createElement("style");
  style.textContent = styles;
  document.head.append(style);
}

/** Runs the callback now and after every change to the page. A change the callback makes runs it again. */
export function watchPage(tidy: () => void): void {
  tidy();
  new MutationObserver(tidy).observe(document.body, { childList: true, subtree: true, characterData: true });
}
