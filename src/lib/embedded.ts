// In another site's frame a page is shown without the menu, the search bar and the notices

/** What the framed site posts to the page around it when Escape is pressed */
export const CLOSE_MESSAGE = "pocket-nethack-close";

export function isEmbedded(): boolean {
  return window.self !== window.top;
}
