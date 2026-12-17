// The box over the game where the player asks Claude questions and reads the conversation
import { openModal } from "../modal";
import { ADDED, addStyles, element, FADE } from "../shared";
import { shortcutButton } from "../shortcut-button";
import { ask, saveToken, savedToken, type AskFailure } from "./ask-request";
import { character, turnCount } from "./character";
import { gameState } from "./game-state";

const COPY = {
  heading: "Ask Claude",
  question: "Ask Claude a question about NetHack",
  asking: "Asking Claude…",
  newConversation: "New conversation",
  token: "Token",
  shortcut: "Keyboard shortcut",
  failures: {
    unreachable: "The Ask server isn't running. Start it with npm run ask.",
    token: "The token doesn't match. Paste the one npm run ask printed.",
    refused: "The Ask server couldn't answer. Check the server terminal for an error message.",
  } satisfies Record<AskFailure, string>,
};

const BOX = `${ADDED}-ask`;

const STYLES = `
.${BOX} { display: flex; flex-direction: column; gap: 10px; width: min(72ch, 90vw); font-family: var(--mono, monospace); }
.${BOX} textarea, .${BOX} input {
  font: inherit; color: inherit; background: var(--bg, #000); border: 1px solid var(--border, #3a3a3a); border-radius: 0; padding: 6px;
}
.${BOX} textarea { resize: vertical; }
.${BOX} textarea:disabled { opacity: 0.5; }
.${BOX}-heading { display: flex; align-items: center; gap: 12px; }
.${BOX}-thread { overflow-y: auto; max-height: 60vh; }
.${BOX}-thread:empty { display: none; }
.${BOX}-turn + .${BOX}-turn { border-top: 1px solid var(--border, #3a3a3a); margin-top: 10px; padding-top: 10px; }
.${BOX}-asked { font-weight: 700; white-space: pre-wrap; margin-bottom: 6px; }
.${BOX}-answer { white-space: pre-wrap; }
.${BOX}-failure { color: var(--danger, #ef4444); }
.${BOX}-settings { display: flex; align-items: center; gap: 8px; border-top: 1px solid var(--border, #3a3a3a); padding-top: 8px; }
.${BOX}-settings input { flex: 1; }
@media (prefers-reduced-motion: no-preference) {
  .${BOX}-turn { animation: ${FADE} 0.2s ease-out; }
}
`;

interface AskBox {
  pane: HTMLElement;
  heading: HTMLElement;
  /** Each question and its answer, oldest first */
  thread: HTMLElement;
  question: HTMLTextAreaElement;
  newConversation: HTMLButtonElement;
}

let box: AskBox | null = null;
// Set by the New conversation button and cleared once a question is sent
let freshNext = false;
let waitingForAnswer = false;

function questionField(): HTMLTextAreaElement {
  const field = document.createElement("textarea");
  field.rows = 3;
  field.placeholder = COPY.question;
  field.setAttribute("aria-label", COPY.question);
  return field;
}

function tokenField(): HTMLInputElement {
  const field = document.createElement("input");
  field.type = "password";
  field.value = savedToken();
  field.setAttribute("aria-label", COPY.token);
  field.addEventListener("change", () => saveToken(field.value));
  return field;
}

function settingsRow(): HTMLElement {
  const row = element("div", `${BOX}-settings`, "");
  row.append(element("span", "", COPY.token), tokenField(), element("span", "", COPY.shortcut), shortcutButton("ask"));
  return row;
}

function startNewConversation(): void {
  if (!box) return;
  freshNext = true;
  box.thread.replaceChildren();
  box.question.value = "";
  box.question.focus();
}

function newConversationButton(): HTMLButtonElement {
  const button = element("button", "", COPY.newConversation);
  button.type = "button";
  button.addEventListener("click", startNewConversation);
  return button;
}

function buildBox(): AskBox {
  const built: AskBox = {
    pane: element("div", BOX, ""),
    heading: element("div", `${BOX}-heading`, ""),
    thread: element("div", `${BOX}-thread`, ""),
    question: questionField(),
    newConversation: newConversationButton(),
  };
  built.heading.append(element("strong", "", COPY.heading), built.newConversation);
  built.pane.append(built.thread, built.question, settingsRow());
  addStyles(STYLES);
  return built;
}

/** @returns The element the answer goes into */
function addTurn(thread: HTMLElement, question: string): HTMLElement {
  const turn = element("div", `${BOX}-turn`, "");
  const answer = element("div", `${BOX}-answer`, COPY.asking);
  turn.append(element("div", `${BOX}-asked`, question), answer);
  thread.append(turn);
  thread.scrollTop = thread.scrollHeight;
  return answer;
}

function showAnswer(thread: HTMLElement, answer: HTMLElement, text: string): void {
  answer.textContent = text;
  thread.scrollTop = thread.scrollHeight;
}

function showFailure(answer: HTMLElement, failure: AskFailure): void {
  answer.classList.add(`${BOX}-failure`);
  answer.textContent = COPY.failures[failure];
}

/** The question field and the New conversation button are off until the answer is complete */
function lockQuestion(current: AskBox, locked: boolean): void {
  waitingForAnswer = locked;
  current.question.disabled = locked;
  current.newConversation.disabled = locked;
  if (!locked) current.question.focus();
}

export function isQuestionField(target: EventTarget | null): boolean {
  return box !== null && target === box.question;
}

async function askWithState(current: AskBox, question: string, answer: HTMLElement): Promise<void> {
  const state = await gameState();
  const fresh = freshNext;
  freshNext = false;
  const failure = await ask({ question, state, character: character(), turn: turnCount(), fresh }, (text) =>
    showAnswer(current.thread, answer, text),
  );
  if (failure) showFailure(answer, failure);
}

/** Moves the question into the conversation and sends it with the game's state */
export async function sendQuestion(): Promise<void> {
  const current = box;
  if (!current || waitingForAnswer) return;
  const question = current.question.value.trim();
  if (!question) return;
  current.question.value = "";
  const answer = addTurn(current.thread, question);
  lockQuestion(current, true);
  try {
    await askWithState(current, question, answer);
  } finally {
    lockQuestion(current, false);
  }
}

export function openAskBox(): void {
  box ??= buildBox();
  openModal(box.pane, box.heading, COPY.heading);
  if (!waitingForAnswer) box.question.focus();
}
