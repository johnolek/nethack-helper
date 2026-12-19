// The window this script opens over the game. Each feature shows its own pane in it.
import { ADDED, addStyles, FADE, FADE_KEYFRAMES } from "./shared";

const COPY = {
  close: "Close",
};

export const MODAL = `${ADDED}-modal`;

// Laid out as nethack.app's own .dialog-backdrop and .dialog are, above their z-index of 10
const STYLES = `
.${MODAL} {
  display: flex; justify-content: center; align-items: center; position: fixed; inset: 0; z-index: 20;
  background: rgba(0, 0, 0, 0.45);
}
.${MODAL}[hidden], .${MODAL} [hidden] { display: none; }
.${MODAL}-panel {
  display: flex; flex-direction: column; gap: 10px; max-width: 94vw; max-height: 86vh; padding: 14px;
  background: var(--panel, #262626); border: 1px solid var(--border, #3a3a3a); border-radius: 10px;
  box-shadow: rgba(0, 0, 0, 0.5) 0 12px 40px;
}
.${MODAL}-bar { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
.${MODAL}-bar a { color: var(--link, #3b82f6); }
@media (prefers-reduced-motion: no-preference) {
  .${MODAL} { animation: ${FADE} 0.2s ease-out; }
}
${FADE_KEYFRAMES}
`;

interface Modal {
  backdrop: HTMLElement;
  panel: HTMLElement;
  /** The open pane's link or heading, beside the Close button */
  barStart: HTMLElement;
  closeButton: HTMLButtonElement;
}

// Built the first time a pane is opened. A pane stays in it once shown, so a frame loads its site once.
let modal: Modal | null = null;
let focusedBeforeOpening: HTMLElement | null = null;

function isOpen(): boolean {
  return modal !== null && !modal.backdrop.hidden;
}

export function closeModal(): void {
  if (!modal || !isOpen()) return;
  const focused = document.activeElement;
  // While a frame has the focus its site gets the keys, so the game would get none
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

// Tab can walk out of the panel onto the game's buttons, where Enter would press one.
// The other userscript's window keeps the focus it takes, or the two would pull it back and forth without end.
function keepFocusInModal(event: FocusEvent): void {
  if (!modal || !isOpen()) return;
  const inAnyModal = event.target instanceof Element && event.target.closest(`.${MODAL}`) !== null;
  if (!inAnyModal) modal.closeButton.focus();
}

function closeOnBackdropClick(event: MouseEvent): void {
  if (event.target === modal?.backdrop) closeModal();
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
    panel: document.createElement("div"),
    barStart: document.createElement("div"),
    closeButton: closeButton(),
  };
  const bar = document.createElement("div");
  bar.className = `${MODAL}-bar`;
  bar.append(built.barStart, built.closeButton);
  built.panel.className = `${MODAL}-panel`;
  built.panel.setAttribute("role", "dialog");
  built.panel.setAttribute("aria-modal", "true");
  built.panel.append(bar);
  built.backdrop.className = `${ADDED} ${MODAL}`;
  built.backdrop.hidden = true;
  built.backdrop.append(built.panel);
  built.backdrop.addEventListener("click", closeOnBackdropClick);
  document.body.append(built.backdrop);
  addStyles(STYLES);
  return built;
}

/**
 * Must run before the game opens a dialog. A dialog also listens for keys on the window.
 * Listeners on one target run in the order they were added.
 */
export function startModalKeyGuard(): void {
  for (const type of ["keydown", "keyup", "keypress"] as const) window.addEventListener(type, keepKeyFromGame, true);
  document.addEventListener("focusin", keepFocusInModal);
}

function showOnly(pane: HTMLElement, panel: HTMLElement): void {
  if (pane.parentElement !== panel) panel.append(pane);
  for (const other of panel.querySelectorAll<HTMLElement>(`:scope > .${MODAL}-pane`)) other.hidden = other !== pane;
}

/**
 * @param pane What fills the window. Pass the same element each time to keep what it has loaded.
 * @param barStart The pane's link or heading, shown beside the Close button
 * @param label The window's name for a screen reader
 */
export function openModal(pane: HTMLElement, barStart: HTMLElement, label: string): void {
  modal ??= buildModal();
  pane.classList.add(`${MODAL}-pane`);
  showOnly(pane, modal.panel);
  modal.barStart.replaceChildren(barStart);
  modal.panel.setAttribute("aria-label", label);
  if (!isOpen()) focusedBeforeOpening = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modal.backdrop.hidden = false;
  modal.closeButton.focus();
}
