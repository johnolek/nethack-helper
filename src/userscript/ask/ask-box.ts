// The box over the game where the player asks Claude a question and reads the answer
import { openModal } from "../modal";
import { ADDED, addStyles, element } from "../shared";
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
.${BOX}-heading { display: flex; align-items: center; gap: 12px; }
.${BOX}-answer { white-space: pre-wrap; overflow-y: auto; max-height: 55vh; }
.${BOX}-answer:empty { display: none; }
.${BOX}-failure { color: var(--danger, #ef4444); }
.${BOX}-settings { display: flex; align-items: center; gap: 8px; border-top: 1px solid var(--border, #3a3a3a); padding-top: 8px; }
.${BOX}-settings input { flex: 1; }
`;

interface AskBox {
  pane: HTMLElement;
  heading: HTMLElement;
  question: HTMLTextAreaElement;
  answer: HTMLElement;
}

let box: AskBox | null = null;
let stopAsking: (() => void) | null = null;
// Set by the New conversation button and cleared once a question is sent
let freshNext = false;
let readingState = false;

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
  stopAsking?.();
  stopAsking = null;
  freshNext = true;
  box.answer.textContent = "";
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
    question: questionField(),
    answer: element("div", `${BOX}-answer`, ""),
  };
  built.heading.append(element("strong", "", COPY.heading), newConversationButton());
  built.pane.append(built.question, built.answer, settingsRow());
  addStyles(STYLES);
  return built;
}

function showAnswer(text: string): void {
  if (!box) return;
  box.answer.classList.remove(`${BOX}-failure`);
  box.answer.textContent = text;
  box.answer.scrollTop = box.answer.scrollHeight;
}

function showFailure(failure: AskFailure): void {
  if (!box) return;
  box.answer.classList.add(`${BOX}-failure`);
  box.answer.textContent = COPY.failures[failure];
}

export function isQuestionField(target: EventTarget | null): boolean {
  return box !== null && target === box.question;
}

/** Sends the question with the game's state. A second Enter while the state is read does nothing. */
export async function sendQuestion(): Promise<void> {
  if (!box || readingState) return;
  const question = box.question.value.trim();
  if (!question) return;
  stopAsking?.();
  showAnswer(COPY.asking);
  readingState = true;
  let state: string;
  try {
    state = await gameState();
  } finally {
    readingState = false;
  }
  const fresh = freshNext;
  freshNext = false;
  stopAsking = ask({ question, state, character: character(), turn: turnCount(), fresh }, {
    onText: showAnswer,
    onDone: () => (stopAsking = null),
    onFailure: showFailure,
  });
}

export function openAskBox(): void {
  box ??= buildBox();
  openModal(box.pane, box.heading, COPY.heading);
  box.question.focus();
  box.question.select();
}
