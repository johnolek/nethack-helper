// The box over the game where the player asks Claude questions and reads the conversation
import { openModal } from "../modal";
import { ADDED, addStyles, element, FADE } from "../shared";
import { shortcutButton } from "../shortcut-button";
import { ask, saveToken, savedToken, type AnswerEvent, type AskFailure } from "./ask-request";
import { character, turnCount } from "./character";
import { gameState } from "./game-state";
import { markdownHtml } from "./markdown";

const COPY = {
  heading: "Ask Claude",
  question: "Ask Claude a question about NetHack",
  asking: "Asking Claude…",
  thinking: "Thinking…",
  reading: (file: string) => `Reading ${file}`,
  searching: (pattern: string, place: string) => `Searching ${place} for ${pattern}`,
  listing: (pattern: string) => `Looking for files matching ${pattern}`,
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
// On <html> while Claude works on a question, and once an answer comes in while the box is closed
export const ANSWERING = `${BOX}-answering`;
export const ANSWER_READY = `${BOX}-answer-ready`;
// The book serif the reference site sets its prose in
const SERIF = `"Iowan Old Style", Charter, "Bitstream Charter", "Palatino Linotype", Palatino, Georgia, serif`;
// Claude Code names the files it reads by their full path. Under the source folder the rest is enough.
const SOURCE_FOLDER = "nethack-git/";

const STYLES = `
.${BOX} { display: flex; flex-direction: column; gap: 12px; width: min(660px, 92vw); }
.${BOX} textarea, .${BOX} input {
  font: 15px/1.5 ${SERIF}; color: inherit; background: var(--bg, #000); border: 1px solid var(--border, #3a3a3a); border-radius: 0; padding: 8px;
}
.${BOX} input { font-family: var(--mono, monospace); font-size: 13px; }
.${BOX} textarea { resize: vertical; }
.${BOX}-heading { display: flex; align-items: center; gap: 12px; }
.${BOX}-thread { display: flex; flex-direction: column; gap: 14px; overflow-y: auto; max-height: 62vh; padding-right: 4px; }
.${BOX}-thread:empty { display: none; }
.${BOX}-asked {
  align-self: flex-end; max-width: 85%; padding: 8px 12px; white-space: pre-wrap; font: 15px/1.5 ${SERIF};
  color: #cfe3ff; background: rgba(59, 130, 246, 0.16); border: 1px solid rgba(96, 165, 250, 0.45);
}
.${BOX}-queued { opacity: 0.55; }
.${BOX}-answer { font: 15px/1.55 ${SERIF}; }
.${BOX}-answer:empty { display: none; }
.${BOX}-answer p { margin: 0 0 0.6em; }
.${BOX}-answer ul, .${BOX}-answer ol { margin: 0 0 0.6em; padding-left: 1.4em; }
.${BOX}-answer li { margin: 0.15em 0; }
.${BOX}-answer > :last-child { margin-bottom: 0; }
.${BOX}-answer code { font: 0.85em var(--mono, monospace); background: rgba(255, 255, 255, 0.08); padding: 0 0.25em; }
.${BOX}-status { font: 12px var(--mono, monospace); color: var(--muted, #9ca3af); }
.${BOX}-status:empty { display: none; }
.${BOX}-failure { color: var(--danger, #ef4444); }
.${BOX}-settings { display: flex; align-items: center; gap: 8px; border-top: 1px solid var(--border, #3a3a3a); padding-top: 8px; }
.${BOX}-settings input { flex: 1; }
@media (prefers-reduced-motion: no-preference) {
  .${BOX}-asked, .${BOX}-status, .${BOX}-answer { animation: ${FADE} 0.2s ease-out; }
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

interface Turn {
  question: string;
  asked: HTMLElement;
  /** What Claude is doing while the answer isn't in yet */
  status: HTMLElement;
  answer: HTMLElement;
  /** The answer's Markdown since Claude's last tool call. Text before a tool call was Claude narrating its search. */
  text: string;
}

let box: AskBox | null = null;
// Set by the New conversation button and cleared once a question is sent
let freshNext = false;
// Questions asked while an answer was coming, in the order they were asked
const queue: Turn[] = [];
let answering = false;

function questionField(): HTMLTextAreaElement {
  const field = document.createElement("textarea");
  field.rows = 2;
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
  if (!box || answering) return;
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

function scrollToEnd(thread: HTMLElement): void {
  thread.scrollTop = thread.scrollHeight;
}

/** A question asked while another is being answered waits in the queue, dimmed */
function addTurn(thread: HTMLElement, question: string): Turn {
  const turn: Turn = {
    question,
    asked: element("div", `${BOX}-asked`, question),
    status: element("div", `${BOX}-status`, ""),
    answer: element("div", `${BOX}-answer`, ""),
    text: "",
  };
  if (answering) turn.asked.classList.add(`${BOX}-queued`);
  thread.append(turn.asked, turn.status, turn.answer);
  scrollToEnd(thread);
  return turn;
}

function shortPath(path: string): string {
  const sourceAt = path.indexOf(SOURCE_FOLDER);
  if (sourceAt >= 0) return path.slice(sourceAt + SOURCE_FOLDER.length);
  const parts = path.split("/");
  return parts[parts.length - 1];
}

function inputText(input: Record<string, unknown>, key: string): string {
  const value = input[key];
  return typeof value === "string" ? value : "";
}

/** Grep and Glob search the whole source when Claude gives no path */
function toolStatus(name: string, input: Record<string, unknown>): string {
  const path = shortPath(inputText(input, "path") || inputText(input, "file_path") || SOURCE_FOLDER);
  if (name === "Read") return COPY.reading(path);
  if (name === "Grep") return COPY.searching(inputText(input, "pattern"), path);
  return COPY.listing(inputText(input, "pattern"));
}

function showEvent(turn: Turn, event: AnswerEvent): void {
  if (event.type === "text") {
    turn.text += event.text;
    turn.status.textContent = "";
  } else if (event.type === "thinking") {
    turn.status.textContent = COPY.thinking;
  } else {
    turn.text = "";
    turn.status.textContent = toolStatus(event.name, event.input);
  }
  turn.answer.innerHTML = markdownHtml(turn.text);
}

function showFailure(turn: Turn, failure: AskFailure): void {
  turn.answer.classList.add(`${BOX}-failure`);
  turn.answer.textContent = COPY.failures[failure];
}

async function answerTurn(current: AskBox, turn: Turn): Promise<void> {
  turn.asked.classList.remove(`${BOX}-queued`);
  turn.status.textContent = COPY.asking;
  const state = await gameState();
  const fresh = freshNext;
  freshNext = false;
  const question = { question: turn.question, state, character: character(), turn: turnCount(), fresh };
  const failure = await ask(question, (event) => showEvent(turn, event));
  turn.status.textContent = "";
  // A run that ended without writing anything failed on the server
  const failed = failure ?? (turn.text.trim() ? null : "refused");
  if (failed) showFailure(turn, failed);
  if (!current.pane.checkVisibility()) document.documentElement.classList.add(ANSWER_READY);
}

/** Answers the queued questions one at a time. New conversation stays off until the queue is empty. */
async function answerQueue(current: AskBox): Promise<void> {
  if (answering) return;
  answering = true;
  current.newConversation.disabled = true;
  document.documentElement.classList.add(ANSWERING);
  try {
    let turn = queue.shift();
    while (turn) {
      await answerTurn(current, turn);
      turn = queue.shift();
    }
  } finally {
    answering = false;
    current.newConversation.disabled = false;
    document.documentElement.classList.remove(ANSWERING);
  }
}

export function isQuestionField(target: EventTarget | null): boolean {
  return box !== null && target === box.question;
}

/** Moves the question into the conversation. It's sent once the answers before it are in. */
export function submitQuestion(): void {
  const current = box;
  if (!current) return;
  const question = current.question.value.trim();
  if (!question) return;
  current.question.value = "";
  queue.push(addTurn(current.thread, question));
  void answerQueue(current);
}

export function openAskBox(): void {
  box ??= buildBox();
  openModal(box.pane, box.heading, COPY.heading);
  document.documentElement.classList.remove(ANSWER_READY);
  box.question.focus();
}
