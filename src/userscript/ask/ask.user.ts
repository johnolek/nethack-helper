// Runs on nethack.app beside the Pocket NetHack script. The build bundles this file and what it imports into one plain script.
import { matchesShortcut } from "../../lib/shortcut";
import { startReadKeyGuard } from "../discoveries-list";
import { startModalKeyGuard } from "../modal";
import { ADDED, addStyles, element, scopeAll, scopeOf, watchPage } from "../shared";
import { isWaitingForShortcut, takeShortcut } from "../shortcut-button";
import { savedShortcut } from "../shortcut-settings";
import { ANSWER_READY, ANSWERING, HOP, isQuestionField, openAskBox, submitQuestion } from "./ask-box";
import { startRememberingLooks } from "./container-looks";

const COPY = {
  opener: "Ask Claude",
};

const OPENER = `${ADDED}-ask-opener`;

// The icon pulses while Claude works. A red dot marks an answer that came in while the box was closed.
// The hop's keyframes come with the box's styles, which are on the page before any answer is.
const STYLES = `
.${OPENER} { position: relative; }
.${ANSWERING} .${OPENER} svg { opacity: 0.6; }
.${ANSWER_READY} .${OPENER}::after {
  content: ""; position: absolute; top: -3px; right: -3px; width: 10px; height: 10px; border-radius: 50%;
  background: var(--danger, #ef4444); border: 2px solid var(--panel, #262626);
}
@keyframes ${OPENER}-pulse { 50% { opacity: 0.25; } }
@media (prefers-reduced-motion: no-preference) {
  .${ANSWERING} .${OPENER} svg { opacity: 1; animation: ${OPENER}-pulse 1.4s ease-in-out infinite; }
  .${ANSWER_READY} .${OPENER} { animation: ${HOP} 0.55s 3; }
}
`;

// Tabler's message-question icon, at the size of the gear beside it
const ICON = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 9h8"/><path d="M8 13h6"/><path d="M14 18h-1l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v4.5"/><path d="M19 22v.01"/><path d="M19 19a2.003 2.003 0 0 0 .914 -3.782a1.98 1.98 0 0 0 -2.414 .483"/></svg>`;

function keepFromGame(event: KeyboardEvent): void {
  event.preventDefault();
  event.stopImmediatePropagation();
}

function onKeydown(event: KeyboardEvent): void {
  if (isWaitingForShortcut()) {
    takeShortcut(event);
    return;
  }
  if (matchesShortcut(event, savedShortcut("ask"))) {
    keepFromGame(event);
    openAskBox();
    return;
  }
  if (event.key !== "Enter" || !isQuestionField(event.target)) return;
  // Shift+Enter starts a new line on its own
  if (event.shiftKey) return;
  keepFromGame(event);
  if (event.metaKey || event.ctrlKey) startNewLine(event.target as HTMLTextAreaElement);
  else submitQuestion();
}

function startNewLine(field: HTMLTextAreaElement): void {
  field.setRangeText("\n", field.selectionStart, field.selectionEnd, "end");
}

function addOpener(gear: HTMLButtonElement): void {
  const opener = element("button", `${gear.className} ${ADDED} ${OPENER}`, "");
  opener.type = "button";
  opener.title = COPY.opener;
  opener.setAttribute("aria-label", COPY.opener);
  opener.innerHTML = ICON;
  scopeAll(opener, scopeOf(gear));
  opener.addEventListener("click", openAskBox);
  // The Pocket NetHack script keeps its own button right after the gear
  gear.before(opener);
}

function tidyOpener(): void {
  const gear = document.querySelector<HTMLButtonElement>('button.map-button[aria-label="Settings"]');
  for (const opener of document.querySelectorAll(`.${OPENER}`)) {
    if (opener.nextElementSibling !== gear) opener.remove();
  }
  if (gear && !gear.previousElementSibling?.classList.contains(OPENER)) addOpener(gear);
}

// Listening in the capture phase on the window gets the key before the game does.
// The box's key guard stops every key in a listener of its own, so this one goes first.
window.addEventListener("keydown", onKeydown, true);
startModalKeyGuard();
startReadKeyGuard();
addStyles(STYLES);
watchPage(tidyOpener);
startRememberingLooks();
