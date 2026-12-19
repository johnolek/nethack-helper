// The box over the game where the player asks Claude questions: the current game's chats down the side, the open chat beside them
import { chatTitle } from "../../lib/chat-title";
import { openModal } from "../modal";
import { ADDED, addStyles, element } from "../shared";
import { shortcutButton } from "../shortcut-button";
import { archiveChat, ask, listChats, saveToken, savedToken, type AskFailure, type SavedChat } from "./ask-request";
import { gameId } from "./character";
import {
  addSavedTurn,
  addTurn,
  failureText,
  finishAnswer,
  scrollToLatestTurn,
  scrollToTurn,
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
  archive: "Archive",
  restore: "Restore",
  archived: (count: number) => `Archived (${count})`,
  token: "Token",
  shortcut: "Keyboard shortcut",
};

const BOX = `${ADDED}-ask`;
// On <html> while Claude works on any chat, and while a chat has an answer the player hasn't seen
export const ANSWERING = `${BOX}-answering`;
export const ANSWER_READY = `${BOX}-answer-ready`;
export const HOP = `${BOX}-hop`;
export const HOP_KEYFRAMES = `@keyframes ${HOP} {
  0%, 100% { transform: translateY(0); animation-timing-function: ease-out; }
  40% { transform: translateY(-7px); animation-timing-function: ease-in; }
}`;

// Tabler's archive and restore icons
const ARCHIVE_ICON = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-10"/><path d="M10 12l4 0"/></svg>`;
const RESTORE_ICON = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.06 13a9 9 0 1 0 .49 -4.087"/><path d="M3 4.001v5h5"/><path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/></svg>`;

const STYLES = `
.${BOX} { display: grid; grid-template-columns: 190px 1fr; gap: 14px; width: min(860px, 94vw); height: min(72vh, 720px); }
.${BOX} textarea, .${BOX} input {
  font: 15px/1.5 ${SERIF}; color: inherit; background: var(--bg, #000); border: 1px solid var(--border, #3a3a3a); border-radius: 0; padding: 8px;
}
.${BOX} input { font-family: var(--mono, monospace); font-size: 13px; }
.${BOX} textarea { resize: vertical; }
.${BOX}-heading { display: flex; align-items: center; gap: 12px; }
.${BOX}-list { display: flex; flex-direction: column; gap: 2px; overflow-y: auto; border-right: 1px solid var(--border, #3a3a3a); padding-right: 8px; }
.${BOX}-row { position: relative; display: flex; align-items: center; }
.${BOX}-row:hover { background: rgba(255, 255, 255, 0.05); }
.${BOX}-row-title {
  flex: 1; min-width: 0; text-align: left; font: 13px/1.35 ${SERIF}; color: inherit; background: none; border: 0; border-radius: 0;
  padding: 6px 18px 6px 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer;
}
.${BOX}-row-action {
  position: absolute; right: 2px; display: none; padding: 3px; color: inherit; background: var(--panel, #262626);
  border: 1px solid var(--border, #3a3a3a); border-radius: 0; cursor: pointer;
}
.${BOX}-row:hover .${BOX}-row-action, .${BOX}-row-action:focus-visible { display: flex; }
.${BOX}-archived { margin-top: auto; padding-top: 8px; border-top: 1px solid var(--border, #3a3a3a); }
.${BOX}-archived summary { font: 12px var(--mono, monospace); color: var(--muted, #9ca3af); cursor: pointer; padding: 4px 8px; }
.${BOX}-archived .${BOX}-row-title { color: var(--muted, #9ca3af); }
.${BOX}-current { background: rgba(255, 255, 255, 0.1); }
.${BOX}-unseen::after {
  content: ""; position: absolute; top: 50%; right: 5px; width: 9px; height: 9px; margin-top: -4.5px; border-radius: 50%;
  background: var(--danger, #ef4444);
}
.${BOX}-working { opacity: 0.6; }
@keyframes ${BOX}-pulse { 50% { opacity: 0.3; } }
${HOP_KEYFRAMES}
@media (prefers-reduced-motion: no-preference) {
  .${BOX}-working { opacity: 1; animation: ${BOX}-pulse 1.4s ease-in-out infinite; }
  .${BOX}-arrived::after { animation: ${HOP} 0.55s 3; }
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
// The player opened the Archived section, which stays open as the list redraws
let archivedOpen = false;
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
  field.addEventListener("change", () => {
    saveToken(field.value);
    void loadChats(gameId());
  });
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

function rowAction(chat: Chat): HTMLButtonElement {
  const label = chat.archived ? COPY.restore : COPY.archive;
  const button = element("button", `${BOX}-row-action`, "");
  button.type = "button";
  button.title = label;
  button.setAttribute("aria-label", label);
  button.innerHTML = chat.archived ? RESTORE_ICON : ARCHIVE_ICON;
  button.addEventListener("click", () => void setArchived(chat, !chat.archived));
  return button;
}

function chatRow(chat: Chat): HTMLElement {
  const row = element("div", `${BOX}-row`, "");
  row.dataset.chat = chat.id;
  row.classList.toggle(`${BOX}-current`, chat === openChat);
  row.classList.toggle(`${BOX}-working`, chat.answering);
  row.classList.toggle(`${BOX}-unseen`, chat.unseen);
  const title = element("button", `${BOX}-row-title`, chat.title);
  title.type = "button";
  title.title = chat.title;
  title.addEventListener("click", () => openChatInBox(chat));
  row.append(title, rowAction(chat));
  return row;
}

function archivedSection(archived: Chat[]): HTMLElement {
  const section = element("details", `${BOX}-archived`, "");
  section.open = archivedOpen;
  section.addEventListener("toggle", () => (archivedOpen = section.open));
  section.append(element("summary", "", COPY.archived(archived.length)), ...archived.map(chatRow));
  return section;
}

function newestFirst(listed: Chat[]): Chat[] {
  return listed.sort((first, second) => second.lastAskedAt - first.lastAskedAt);
}

/** Chats show in the list from their first question on. Archived ones wait in a section of their own at the bottom. */
function renderList(): void {
  if (!box) return;
  const asked = chats.filter((chat) => chat.title);
  const active = newestFirst(asked.filter((chat) => !chat.archived));
  const archived = newestFirst(asked.filter((chat) => chat.archived));
  const rows = active.map(chatRow);
  box.list.replaceChildren(...rows);
  if (archived.length) box.list.append(archivedSection(archived));
  updateSignals();
}

/** Rows from a later redraw of the list come without the hop */
function hopDot(chat: Chat): void {
  if (!box) return;
  const row = box.list.querySelector(`[data-chat="${chat.id}"]`);
  if (row) row.classList.add(`${BOX}-arrived`);
}

function openChatInBox(chat: Chat): void {
  if (!box) return;
  openChat = chat;
  chat.unseen = false;
  box.chatHolder.replaceChildren(chat.thread);
  scrollToLatestTurn(chat.thread);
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

/** The newest chat still in the list, or a new chat when every chat is archived */
function openLatestChat(): void {
  const latest = newestFirst(chats.filter((chat) => chat.title && !chat.archived))[0];
  if (latest) openChatInBox(latest);
  else startNewChat();
}

/** Moves the chat at once and moves it back if the server refuses */
async function setArchived(chat: Chat, archived: boolean): Promise<void> {
  chat.archived = archived;
  if (archived && chat === openChat) openLatestChat();
  else renderList();
  const saved = await archiveChat(chat.id, archived);
  if (typeof saved !== "string") return;
  chat.archived = !archived;
  renderList();
}

function showListFailure(message: string): void {
  if (!box) return;
  box.chatHolder.replaceChildren(element("div", `${BOX}-failure`, message));
}

/** The server saves a turn once its answer is in, so its list is behind for these chats */
function unansweredChats(game: string): Chat[] {
  return chats.filter((chat) => chat.game === game && (chat.answering || chat.queue.length > 0));
}

/**
 * Lists the game's chats from the server. The open chat stays open while it waits for an answer.
 * Otherwise the most recent chat opens, or a new chat when the game has none.
 */
async function loadChats(game: string): Promise<void> {
  listedGame = game;
  chats = unansweredChats(game);
  if (openChat && !chats.includes(openChat)) openChat = null;
  const saved = await listChats(game);
  if (typeof saved === "string") {
    // The next opening of the box asks again
    listedGame = null;
    showListFailure(failureText(saved));
    return;
  }
  const unanswered = unansweredChats(game);
  const unansweredIds = unanswered.map((chat) => chat.id);
  const answered = saved.filter((chat) => !unansweredIds.includes(chat.id));
  chats = [...unanswered, ...answered.map((chat, index) => savedChatView(chat, answered.length - index))];
  if (openChat && !chats.includes(openChat)) openChat = null;
  if (openChat) openChatInBox(openChat);
  else openLatestChat();
}

function readGameState(): Promise<string> {
  const read = stateReads.then(gameState);
  stateReads = read.catch(() => undefined);
  return read;
}

/** @returns Null once the answer is complete */
async function askAboutGame(chat: Chat, turn: Turn): Promise<AskFailure | null> {
  let state: string;
  try {
    state = await readGameState();
  } catch (error) {
    console.error(error);
    return "state";
  }
  const question = { chatId: chat.id, game: chat.game, question: turn.question, state };
  return ask(question, (event) => showEvent(turn, event));
}

async function answerTurn(chat: Chat, turn: Turn): Promise<void> {
  startAnswer(turn);
  scrollToTurn(chat.thread, turn.element);
  const failure = await askAboutGame(chat, turn);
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
    if (chat.unseen) hopDot(chat);
  }
}

export function isQuestionField(target: EventTarget | null): boolean {
  return box !== null && target === box.question;
}

/** Moves the question into the open chat. It's sent once the chat's answers before it are in. */
export function submitQuestion(): void {
  const current = box;
  if (!current) return;
  const question = current.question.value.trim();
  if (!question) return;
  if (!openChat) startNewChat();
  const chat = openChat;
  if (!chat) return;
  current.question.value = "";
  chat.title ||= chatTitle(question);
  chat.lastAskedAt = Date.now();
  chat.queue.push(addTurn(chat.thread, question, chat.answering));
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
