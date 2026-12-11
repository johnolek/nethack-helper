// Shows a page of Pocket NetHack in a frame over the game
import { CLOSE_MESSAGE } from "../lib/embedded";
import { ADDED, addStyles, FADE, FADE_KEYFRAMES, SITE_URL } from "./shared";

const COPY = {
  openInSite: "Open in Pocket NetHack",
  close: "Close",
  frameTitle: "Pocket NetHack",
};

const MODAL = `${ADDED}-modal`;

// Laid out as nethack.app's own .dialog-backdrop and .dialog are, above their z-index of 10
const STYLES = `
.${MODAL} {
  display: flex; justify-content: center; align-items: center; position: fixed; inset: 0; z-index: 20;
  background: rgba(0, 0, 0, 0.45);
}
.${MODAL}[hidden] { display: none; }
.${MODAL}-panel {
  display: flex; flex-direction: column; gap: 10px; width: min(900px, 94vw); height: 86vh; padding: 14px;
  background: var(--panel, #262626); border: 1px solid var(--border, #3a3a3a); border-radius: 10px;
  box-shadow: rgba(0, 0, 0, 0.5) 0 12px 40px;
}
.${MODAL}-bar { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.${MODAL}-bar a { color: var(--link, #3b82f6); }
.${MODAL} iframe { flex: 1; min-height: 0; border: 1px solid var(--border, #3a3a3a); border-radius: 6px; background: #000; }
@media (prefers-reduced-motion: no-preference) {
  .${MODAL} { animation: ${FADE} 0.2s ease-out; }
}
${FADE_KEYFRAMES}
`;

const SITE_ORIGIN = new URL(SITE_URL).origin;

interface Modal {
  backdrop: HTMLElement;
  siteLink: HTMLAnchorElement;
  closeButton: HTMLButtonElement;
  frame: HTMLIFrameElement;
}

// Built the first time a page is opened, then kept so its frame loads the site once
let modal: Modal | null = null;
let focusedBeforeOpening: HTMLElement | null = null;

function isOpen(): boolean {
  return modal !== null && !modal.backdrop.hidden;
}

function closeModal(): void {
  if (!modal || !isOpen()) return;
  const focused = document.activeElement;
  // While the frame has the focus its site gets the keys, so the game would get none
  if (focused instanceof HTMLElement && modal.backdrop.contains(focused)) focused.blur();
  modal.backdrop.hidden = true;
  focusedBeforeOpening?.focus();
}

/** The browser still acts on the key: Tab moves the focus and Enter presses the Close button */
function keepKeyFromGame(event: KeyboardEvent): void {
  if (!isOpen()) return;
  event.stopImmediatePropagation();
  if (event.type === "keydown" && event.key === "Escape") closeModal();
}

// With the frame focused the keys go to the site, which posts this when Escape is pressed
function closeWhenSiteAsks(event: MessageEvent): void {
  if (event.origin === SITE_ORIGIN && event.data === CLOSE_MESSAGE) closeModal();
}

// Tab can walk out of the panel onto the game's buttons, where Enter would press one
function keepFocusInModal(event: FocusEvent): void {
  if (!modal || !isOpen()) return;
  if (event.target instanceof Node && !modal.backdrop.contains(event.target)) modal.closeButton.focus();
}

function closeOnBackdropClick(event: MouseEvent): void {
  if (event.target === modal?.backdrop) closeModal();
}

function siteLink(): HTMLAnchorElement {
  const link = document.createElement("a");
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = COPY.openInSite;
  return link;
}

function closeButton(): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = COPY.close;
  button.addEventListener("click", closeModal);
  return button;
}

function buildModal(): Modal {
  const built: Modal = {
    backdrop: document.createElement("div"),
    siteLink: siteLink(),
    closeButton: closeButton(),
    frame: document.createElement("iframe"),
  };
  built.frame.title = COPY.frameTitle;
  const bar = document.createElement("div");
  bar.className = `${MODAL}-bar`;
  bar.append(built.siteLink, built.closeButton);
  const panel = document.createElement("div");
  panel.className = `${MODAL}-panel`;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", COPY.frameTitle);
  panel.append(bar, built.frame);
  built.backdrop.className = `${ADDED} ${MODAL}`;
  built.backdrop.hidden = true;
  built.backdrop.append(panel);
  built.backdrop.addEventListener("click", closeOnBackdropClick);
  document.body.append(built.backdrop);
  addStyles(STYLES);
  for (const type of ["keydown", "keyup", "keypress"] as const) window.addEventListener(type, keepKeyFromGame, true);
  document.addEventListener("focusin", keepFocusInModal);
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
  modal ??= buildModal();
  const address = `${SITE_URL}/${path}`;
  modal.siteLink.href = address;
  showInFrame(modal.frame, address);
  focusedBeforeOpening = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modal.backdrop.hidden = false;
  modal.closeButton.focus();
}
