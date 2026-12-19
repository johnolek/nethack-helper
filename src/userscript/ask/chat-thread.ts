// One chat's conversation in the Ask box: each question on the right, and under it what Claude is doing, then its answer
import { ADDED, element, FADE } from "../shared";
import type { AnswerEvent, AskFailure, SavedTurn } from "./ask-request";
import { markdownHtml } from "./markdown";

const COPY = {
  asking: "Asking Claude…",
  thinking: "Thinking…",
  reading: (file: string) => `Reading ${file}`,
  searching: (pattern: string, place: string) => `Searching ${place} for ${pattern}`,
  listing: (pattern: string) => `Looking for files matching ${pattern}`,
  failures: {
    unreachable: "The Ask server isn't running. Start it with npm run ask.",
    token: "The token doesn't match. Paste the one npm run ask printed.",
    refused: "The Ask server couldn't answer. Check the server terminal for an error message.",
    state: "Unable to read game data. Please refresh and try again.",
  } satisfies Record<AskFailure, string>,
};

const THREAD = `${ADDED}-ask-thread`;
// The book serif the reference site sets its prose in
export const SERIF = `"Iowan Old Style", Charter, "Bitstream Charter", "Palatino Linotype", Palatino, Georgia, serif`;
// Claude Code names the files it reads by their full path. Under the source folder the rest is enough.
const SOURCE_FOLDER = "nethack-git/";

export const THREAD_STYLES = `
.${THREAD} { display: flex; flex-direction: column; gap: 14px; overflow-y: auto; min-height: 0; flex: 1; padding-right: 4px; }
.${THREAD}:empty { display: none; }
.${THREAD}-turn { display: flex; flex-direction: column; gap: 14px; }
.${THREAD}-turn:last-child { min-height: 100%; }
.${THREAD}-asked {
  align-self: flex-end; max-width: 85%; padding: 8px 12px; white-space: pre-wrap; font: 15px/1.5 ${SERIF};
  color: #cfe3ff; background: rgba(59, 130, 246, 0.16); border: 1px solid rgba(96, 165, 250, 0.45);
}
.${THREAD}-queued { opacity: 0.55; }
.${THREAD}-answer { font: 15px/1.55 ${SERIF}; }
.${THREAD}-answer:empty { display: none; }
.${THREAD}-answer p { margin: 0 0 0.6em; }
.${THREAD}-answer ul, .${THREAD}-answer ol { margin: 0 0 0.6em; padding-left: 1.4em; }
.${THREAD}-answer li { margin: 0.15em 0; }
.${THREAD}-answer > :last-child { margin-bottom: 0; }
.${THREAD}-answer code { font: 0.85em var(--mono, monospace); background: rgba(255, 255, 255, 0.08); padding: 0 0.25em; }
.${THREAD}-status { font: 12px var(--mono, monospace); color: var(--muted, #9ca3af); }
.${THREAD}-status:empty { display: none; }
.${THREAD}-failure { color: var(--danger, #ef4444); }
@media (prefers-reduced-motion: no-preference) {
  .${THREAD}-asked, .${THREAD}-status, .${THREAD}-answer { animation: ${FADE} 0.2s ease-out; }
}
`;

export interface Turn {
  /** Holds the question, the status and the answer */
  element: HTMLElement;
  question: string;
  asked: HTMLElement;
  /** What Claude is doing while the answer isn't in yet */
  status: HTMLElement;
  answer: HTMLElement;
  /** The answer's Markdown since Claude's last tool call. Text before a tool call was Claude narrating its search. */
  text: string;
}

export function threadElement(): HTMLElement {
  return element("div", THREAD, "");
}

/** Scrolls the thread so the turn's question is the first thing in view */
export function scrollToTurn(thread: HTMLElement, turn: Element): void {
  const offset = turn.getBoundingClientRect().top - thread.getBoundingClientRect().top;
  thread.scrollTop += offset;
}

export function scrollToLatestTurn(thread: HTMLElement): void {
  const latest = thread.lastElementChild;
  if (latest) scrollToTurn(thread, latest);
}

/** @param queued The question waits for the answers before it, dimmed */
export function addTurn(thread: HTMLElement, question: string, queued: boolean): Turn {
  const turn: Turn = {
    element: element("div", `${THREAD}-turn`, ""),
    question,
    asked: element("div", `${THREAD}-asked`, question),
    status: element("div", `${THREAD}-status`, ""),
    answer: element("div", `${THREAD}-answer`, ""),
    text: "",
  };
  if (queued) turn.asked.classList.add(`${THREAD}-queued`);
  turn.element.append(turn.asked, turn.status, turn.answer);
  thread.append(turn.element);
  return turn;
}

export function failureText(failure: AskFailure): string {
  return COPY.failures[failure];
}

export function showFailure(turn: Turn, failure: AskFailure): void {
  turn.answer.classList.add(`${THREAD}-failure`);
  turn.answer.textContent = failureText(failure);
}

/** A saved question and its answer, as they were when the chat was last open */
export function addSavedTurn(thread: HTMLElement, saved: SavedTurn): void {
  const turn = addTurn(thread, saved.question, false);
  if (saved.failed) {
    showFailure(turn, "refused");
    return;
  }
  turn.text = saved.answer;
  turn.answer.innerHTML = markdownHtml(saved.answer);
}

export function startAnswer(turn: Turn): void {
  turn.asked.classList.remove(`${THREAD}-queued`);
  turn.status.textContent = COPY.asking;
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

export function showEvent(turn: Turn, event: AnswerEvent): void {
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

/** A run that ended without writing anything failed on the server */
export function finishAnswer(turn: Turn, failure: AskFailure | null): void {
  turn.status.textContent = "";
  const failed = failure ?? (turn.text.trim() ? null : "refused");
  if (failed) showFailure(turn, failed);
}
