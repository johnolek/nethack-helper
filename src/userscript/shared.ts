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

export type DiscoveriesApi = typeof import("../api/discoveries");
export type MessagesApi = typeof import("../api/messages");
export type WeightsApi = typeof import("../api/weights");

export function namesApi(): Promise<NamesApi> {
  return import(apiAddress("names"));
}

export function discoveriesApi(): Promise<DiscoveriesApi> {
  return import(apiAddress("discoveries"));
}

export function messagesApi(): Promise<MessagesApi> {
  return import(apiAddress("messages"));
}

export function weightsApi(): Promise<WeightsApi> {
  return import(apiAddress("weights"));
}

/** Null when the module fails to load */
export async function loaded<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    console.error(error);
    return null;
  }
}

/** A name in the message feed that opens a page of the site */
export interface NameLink {
  range: Range;
  /** The page's address on the site, from "#/" on */
  path: string;
}

export function inventoryLine(row: Element): string {
  const text = row.querySelector(".inv-text");
  return text?.textContent ?? "";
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

/** The text the game put under the element, without what the script added */
export function gameText(root: Element): string {
  const texts = gameTexts(root);
  return texts.map((text) => text.data).join("");
}

export function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text: string): HTMLElementTagNameMap[K] {
  const made = document.createElement(tag);
  made.className = className;
  made.textContent = text;
  return made;
}

/** The data-v- attribute Vue gives each element of a component that has scoped styles */
export function scopeOf(component: Element): string | null {
  return component.getAttributeNames().find((name) => name.startsWith("data-v-")) ?? null;
}

/** Elements carrying the component's data-v- attribute take its scoped styles */
export function scopeAll(root: Element, scope: string | null): void {
  if (!scope) return;
  for (const added of [root, ...root.querySelectorAll("*")]) added.setAttribute(scope, "");
}

export function addStyles(styles: string): void {
  const style = document.createElement("style");
  style.textContent = styles;
  document.head.append(style);
}

// Sent when the player turns a feature on or off
export const SWITCHED = `${ADDED}-switched`;

/** Runs the callback now, after every change to the page and after each feature switch. A change the callback makes runs it again. */
export function watchPage(tidy: () => void): void {
  tidy();
  new MutationObserver(tidy).observe(document.body, { childList: true, subtree: true, characterData: true });
  window.addEventListener(SWITCHED, tidy);
}
