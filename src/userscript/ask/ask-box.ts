// The box over the game where the player asks Claude questions: the current game's chats down the side, the open chat beside them
import { chatTitle } from "../../lib/chat-title";
import { openModal } from "../modal";
import { ADDED, addStyles, element } from "../shared";
import { shortcutButton } from "../shortcut-button";
import { ask, listChats, saveToken, savedToken, type SavedChat } from "./ask-request";
import { gameId } from "./character";
import {
  addSavedTurn,
  addTurn,
  failureText,
  finishAnswer,
  scrollToEnd,
  SERIF,
  showEvent,
  startAnswer,
  THREAD_STYLES,
  threadElement,
  type Turn,
} from "./chat-thread";
import { gameState } from "./game-state";

const COPY = {
  heading: "Ask Claude",
  question: "Ask Claude a question about NetHack",
  newChat: "New chat",
  token: "Token",
  shortcut: "Keyboard shortcut",
};

const BOX = `${ADDED}-ask`;
// On <html> while Claude works on any chat, and while a chat has an answer the player hasn't seen
export const ANSWERING = `${BOX}-answering`;
export const ANSWER_READY = `${BOX}-answer-ready`;

const STYLES = `
.${BOX} { display: grid; grid-template-columns: 190px 1fr; gap: 14px; width: min(860px, 94vw); height: min(72vh, 720px); }
.${BOX} textarea, .${BOX} input {
  font: 15px/1.5 ${SERIF}; color: inherit; background: var(--bg, #000); border: 1px solid var(--border, #3a3a3a); border-radius: 0; padding: 8px;
}
.${BOX} input { font-family: var(--mono, monospace); font-size: 13px; }
.${BOX} textarea { resize: vertical; }
.${BOX}-heading { display: flex; align-items: center; gap: 12px; }
.${BOX}-list { display: flex; flex-direction: column; gap: 2px; overflow-y: auto; border-right: 1px solid var(--border, #3a3a3a); padding-right: 8px; }
.${BOX}-row {
  position: relative; text-align: left; font: 13px/1.35 ${SERIF}; color: inherit; background: none; border: 0; border-radius: 0;
  padding: 6px 18px 6px 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer;
}
.${BOX}-row:hover { background: rgba(255, 255, 255, 0.05); }
.${BOX}-current { background: rgba(255, 255, 255, 0.1); }
.${BOX}-unseen::after {
  content: ""; position: absolute; top: 50%; right: 6px; width: 7px; height: 7px; margin-top: -3.5px; border-radius: 50%;
  background: var(--danger, #ef4444);
}
.${BOX}-working { opacity: 0.6; }
@keyframes ${BOX}-pulse { 50% { opacity: 0.3; } }
@media (prefers-reduced-motion: no-preference) {
  .${BOX}-working { opacity: 1; animation: ${BOX}-pulse 1.4s ease-in-out infinite; }
}
.${BOX}-main { display: flex; flex-direction: column; gap: 12px; min-width: 0; min-height: 0; }
.${BOX}-chat { display: flex; flex-direction: column; flex: 1; min-height: 0; }
.${BOX}-failure { color: var(--danger, #ef4444); font: 15px/1.5 ${SERIF}; }
.${BOX}-settings { display: flex; align-items: center; gap: 8px; border-top: 1px solid var(--border, #3a3a3a); padding-top: 8px; }
.${BOX}-settings input { flex: 1; }
${THREAD_STYLES}
`;

interface AskBox {
  pane: HTMLElement;
  heading: HTMLElement;
  list: HTMLElement;
  /** Holds the open chat's conversation */
  chatHolder: HTMLElement;
  question: HTMLTextAreaElement;
}

interface Chat {
  id: string;
  /** The game the chat belongs to */
  game: string;
  /** Empty until the chat's first question */
  title: string;
  archived: boolean;
  thread: HTMLElement;
  /** Questions waiting for the answers before them */
  queue: Turn[];
  answering: boolean;
  /** An answer came in while the player wasn't looking at this chat */
  unseen: boolean;
  /** Orders the list, the chat asked in most recently first */
  lastAskedAt: number;
}

let box: AskBox | null = null;
let chats: Chat[] = [];
let openChat: Chat | null = null;
// The game whose chats are in the list
let listedGame: string | null = null;
// Each read of the game's windows opens and closes them, so chats asking at once take turns
let stateReads: Promise<unknown> = Promise.resolve();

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

function newChatButton(): HTMLButtonElement {
  const button = element("button", "", COPY.newChat);
  button.type = "button";
  button.addEventListener("click", startNewChat);
  return button;
}

function buildBox(): AskBox {
  const built: AskBox = {
    pane: element("div", BOX, ""),
    heading: element("div", `${BOX}-heading`, ""),
    list: element("div", `${BOX}-list`, ""),
    chatHolder: element("div", `${BOX}-chat`, ""),
    question: questionField(),
  };
  built.heading.append(element("strong", "", COPY.heading), newChatButton());
  const main = element("div", `${BOX}-main`, "");
  main.append(built.chatHolder, built.question, settingsRow());
  built.pane.append(built.list, main);
  addStyles(STYLES);
  return built;
}

function isBoxOpen(): boolean {
  return box !== null && box.pane.checkVisibility();
}

function chatFor(game: string, id: string): Chat {
  return { id, game, title: "", archived: false, thread: threadElement(), queue: [], answering: false, unseen: false, lastAskedAt: 0 };
}

function savedChatView(saved: SavedChat, listedAt: number): Chat {
  const chat = chatFor(saved.game, saved.id);
  chat.title = saved.title;
  chat.archived = saved.archived;
  // The server lists the most recent chat first
  chat.lastAskedAt = listedAt;
  for (const turn of saved.turns) addSavedTurn(chat.thread, turn);
  return chat;
}

/** The pulse and red dot on the button under the map cover every chat */
function updateSignals(): void {
  const root = document.documentElement;
  root.classList.toggle(ANSWERING, chats.some((chat) => chat.answering));
  root.classList.toggle(ANSWER_READY, chats.some((chat) => chat.unseen));
}

function chatRow(chat: Chat): HTMLButtonElement {
  const row = element("button", `${BOX}-row`, chat.title);
  row.type = "button";
  row.title = chat.title;
  row.classList.toggle(`${BOX}-current`, chat === openChat);
  row.classList.toggle(`${BOX}-working`, chat.answering);
  row.classList.toggle(`${BOX}-unseen`, chat.unseen);
  row.addEventListener("click", () => openChatInBox(chat));
  return row;
}

/** Chats show in the list from their first question on */
function renderList(): void {
  if (!box) return;
  const listed = chats.filter((chat) => chat.title && !chat.archived);
  const newestFirst = listed.sort((first, second) => second.lastAskedAt - first.lastAskedAt);
  box.list.replaceChildren(...newestFirst.map(chatRow));
  updateSignals();
}

function openChatInBox(chat: Chat): void {
  if (!box) return;
  openChat = chat;
  chat.unseen = false;
  box.chatHolder.replaceChildren(chat.thread);
  renderList();
  box.question.focus();
}

function startNewChat(): void {
  if (openChat && !openChat.title) {
    box?.question.focus();
    return;
  }
  const chat = chatFor(listedGame ?? gameId(), crypto.randomUUID());
  chats.push(chat);
  openChatInBox(chat);
}

function showListFailure(message: string): void {
  if (!box) return;
  box.chatHolder.replaceChildren(element("div", `${BOX}-failure`, message));
}

/** Lists the game's chats from the server and opens the most recent one, or a new chat when the game has none */
async function loadChats(game: string): Promise<void> {
  listedGame = game;
  chats = [];
  openChat = null;
  const saved = await listChats(game);
  if (typeof saved === "string") {
    // The next opening of the box asks again
    listedGame = null;
    showListFailure(failureText(saved));
    return;
  }
  chats = saved.map((chat, index) => savedChatView(chat, saved.length - index));
  const latest = chats.find((chat) => !chat.archived);
  if (latest) openChatInBox(latest);
  else startNewChat();
}

function readGameState(): Promise<string> {
  const read = stateReads.then(gameState);
  stateReads = read.catch(() => undefined);
  return read;
}

async function answerTurn(chat: Chat, turn: Turn): Promise<void> {
  startAnswer(turn);
  const state = await readGameState();
  const question = { chatId: chat.id, game: chat.game, question: turn.question, state };
  const failure = await ask(question, (event) => showEvent(turn, event));
  finishAnswer(turn, failure);
  chat.unseen = chat !== openChat || !isBoxOpen();
}

/** Answers the chat's queued questions one at a time */
async function answerQueue(chat: Chat): Promise<void> {
  if (chat.answering) return;
  chat.answering = true;
  renderList();
  try {
    let turn = chat.queue.shift();
    while (turn) {
      await answerTurn(chat, turn);
      turn = chat.queue.shift();
    }
  } finally {
    chat.answering = false;
    renderList();
  }
}

export function isQuestionField(target: EventTarget | null): boolean {
  return box !== null && target === box.question;
}

/** Moves the question into the open chat. It's sent once the chat's answers before it are in. */
export function submitQuestion(): void {
  const current = box;
  const chat = openChat;
  if (!current || !chat) return;
  const question = current.question.value.trim();
  if (!question) return;
  current.question.value = "";
  chat.title ||= chatTitle(question);
  chat.lastAskedAt = Date.now();
  chat.queue.push(addTurn(chat.thread, question, chat.answering));
  scrollToEnd(chat.thread);
  void answerQueue(chat);
}

export function openAskBox(): void {
  box ??= buildBox();
  openModal(box.pane, box.heading, COPY.heading);
  const game = gameId();
  if (game !== listedGame) {
    void loadChats(game);
  } else if (openChat) {
    openChatInBox(openChat);
  }
  box.question.focus();
}
