// Shows a page of Pocket NetHack in a frame over the game
import { CLOSE_MESSAGE } from "../lib/embedded";
import { closeModal, MODAL, openModal } from "./modal";
import { addStyles, SITE_URL } from "./shared";

const COPY = {
  openInSite: "Open in a new tab",
  frameTitle: "Pocket NetHack",
};

// The panel shrinks the frame to fit under its bar
const STYLES = `
iframe.${MODAL}-pane {
  width: min(900px, 94vw); max-width: 100%; height: 86vh; min-height: 0;
  border: 1px solid var(--border, #3a3a3a); border-radius: 6px; background: #000;
}
`;

const SITE_ORIGIN = new URL(SITE_URL).origin;

interface PagePane {
  siteLink: HTMLAnchorElement;
  frame: HTMLIFrameElement;
}

// Built the first time a page is opened, then kept so its frame loads the site once
let pagePane: PagePane | null = null;

// With the frame focused the keys go to the site, which posts this when Escape is pressed
function closeWhenSiteAsks(event: MessageEvent): void {
  if (event.origin === SITE_ORIGIN && event.data === CLOSE_MESSAGE) closeModal();
}

function siteLink(): HTMLAnchorElement {
  const link = document.createElement("a");
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = COPY.openInSite;
  return link;
}

function buildPagePane(): PagePane {
  const built: PagePane = { siteLink: siteLink(), frame: document.createElement("iframe") };
  built.frame.title = COPY.frameTitle;
  addStyles(STYLES);
  window.addEventListener("message", closeWhenSiteAsks);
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
  showInFrame(pagePane.frame, address);
  openModal(pagePane.frame, pagePane.siteLink, COPY.frameTitle);
}
