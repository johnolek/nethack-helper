// Shows a page of Pocket NetHack in a frame over the game
import { CLOSE_MESSAGE, CLOSE_SEARCH_MESSAGE, heroMessage, isAddressMessage, OPEN_SEARCH_MESSAGE, shortcutMessage } from "../lib/embedded";
import { armorClass, hitPoints } from "./hero";
import { closeModal, MODAL, openModal } from "./modal";
import { savedShortcut } from "./shortcut-settings";
import { shortcutButton } from "./shortcut-button";
import { addStyles, SITE_URL } from "./shared";

const COPY = {
  openInSite: "Open in a new tab",
  frameTitle: "Pocket NetHack",
};

// The panel shrinks the frame to fit under its bar
const STYLES = `
iframe.${MODAL}-pane {
  width: min(1200px, 94vw); max-width: 100%; height: 86vh; min-height: 0;
  border: 1px solid var(--border, #3a3a3a); border-radius: 6px; background: #000;
}
.${MODAL}-page-bar { display: flex; align-items: center; gap: 16px; }
`;

const SITE_ORIGIN = new URL(SITE_URL).origin;
const HOME = "#/";

interface PagePane {
  /** The link and the shortcut button, shown beside the Close button */
  bar: HTMLElement;
  siteLink: HTMLAnchorElement;
  frame: HTMLIFrameElement;
  /** The site in the frame has posted its address, so it takes messages */
  siteListens: boolean;
  /** Search was asked for before the site took messages */
  searchWanted: boolean;
}

// Built the first time a page is opened, then kept so its frame loads the site once
let pagePane: PagePane | null = null;

function postToSite(frame: HTMLIFrameElement, message: unknown): void {
  frame.contentWindow?.postMessage(message, SITE_ORIGIN);
}

function postHero(frame: HTMLIFrameElement): void {
  postToSite(frame, heroMessage(armorClass(), hitPoints()));
}

function showSearch(pane: PagePane): void {
  // The site puts the cursor in its search field, and the frame needs the focus for the keys to go there
  pane.frame.focus();
  pane.searchWanted = !pane.siteListens;
  if (pane.siteListens) postToSite(pane.frame, OPEN_SEARCH_MESSAGE);
}

/** The site posts its address once it takes messages and again each time it changes page */
function noteSiteAddress(pane: PagePane, hash: string): void {
  pane.siteLink.href = `${SITE_URL}/${hash}`;
  if (pane.siteListens) return;
  pane.siteListens = true;
  const shortcut = savedShortcut("search");
  postToSite(pane.frame, shortcutMessage(shortcut));
  postHero(pane.frame);
  if (pane.searchWanted) showSearch(pane);
}

function onSiteMessage(event: MessageEvent): void {
  if (!pagePane || event.origin !== SITE_ORIGIN) return;
  // With the frame focused the keys go to the site, which posts this when Escape is pressed
  if (event.data === CLOSE_MESSAGE) closeModal();
  else if (isAddressMessage(event.data)) noteSiteAddress(pagePane, event.data.hash);
}

function siteLink(): HTMLAnchorElement {
  const link = document.createElement("a");
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = COPY.openInSite;
  return link;
}

function buildPagePane(): PagePane {
  const built: PagePane = {
    bar: document.createElement("div"),
    siteLink: siteLink(),
    frame: document.createElement("iframe"),
    siteListens: false,
    searchWanted: false,
  };
  built.bar.className = `${MODAL}-page-bar`;
  const button = shortcutButton((shortcut) => postToSite(built.frame, shortcutMessage(shortcut)));
  built.bar.append(built.siteLink, button);
  built.frame.title = COPY.frameTitle;
  addStyles(STYLES);
  window.addEventListener("message", onSiteMessage);
  return built;
}

function showInFrame(frame: HTMLIFrameElement, address: string): void {
  if (!frame.src) frame.src = address;
  // Only the part after # differs, so the site changes page without loading again.
  // replace() keeps the frame's pages out of the Back button's history.
  else frame.contentWindow?.location.replace(address);
}

/** @param path The page's address on the site, from "#/" on */
export function openPage(path: string): void {
  pagePane ??= buildPagePane();
  const address = `${SITE_URL}/${path}`;
  pagePane.siteLink.href = address;
  pagePane.searchWanted = false;
  // The search box stays open in the frame when the window is closed with the mouse
  postToSite(pagePane.frame, CLOSE_SEARCH_MESSAGE);
  postHero(pagePane.frame);
  showInFrame(pagePane.frame, address);
  openModal(pagePane.frame, pagePane.bar, COPY.frameTitle);
}

/** Opens the site's search over the page the frame last showed, or over the site's first page */
export function openSearch(): void {
  pagePane ??= buildPagePane();
  if (!pagePane.frame.src) {
    pagePane.siteLink.href = `${SITE_URL}/${HOME}`;
    showInFrame(pagePane.frame, pagePane.siteLink.href);
  }
  postHero(pagePane.frame);
  openModal(pagePane.frame, pagePane.bar, COPY.frameTitle);
  showSearch(pagePane);
}
