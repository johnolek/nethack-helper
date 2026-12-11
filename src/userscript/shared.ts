// What the userscript's features share

// The build puts the site's address in place of this name
declare const POCKET_NETHACK_URL: string;
export const SITE_URL = POCKET_NETHACK_URL;

// Every element this script adds to the page carries this class
export const ADDED = "pocket-nethack";

// An element that appears in answer to something fades in with this animation
export const FADE = `${ADDED}-fade`;
export const FADE_KEYFRAMES = `@keyframes ${FADE} { from { opacity: 0; } }`;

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
