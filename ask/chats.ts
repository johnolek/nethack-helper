// Each chat of the Ask box as a JSON file in ask/chats/, so chats survive a page reload and a server restart
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CHATS_DIRECTORY = join(import.meta.dirname, "chats");
// The browser names a chat with crypto.randomUUID(), and the name becomes a file name
const CHAT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const TITLE_LENGTH = 60;

export interface ChatTurn {
  question: string;
  answer: string;
  /** Claude Code wrote nothing, or the player closed the request */
  failed: boolean;
  askedAt: string;
}

export interface Chat {
  id: string;
  /** nethack.app's UUID for the game, from its address */
  game: string;
  title: string;
  archived: boolean;
  /** Claude Code's session for the chat. Null until its first answer. */
  sessionId: string | null;
  /** How much of Claude's context the last answer used */
  contextTokens: number;
  updatedAt: string;
  turns: ChatTurn[];
}

export function isChatId(id: unknown): id is string {
  return typeof id === "string" && CHAT_ID.test(id);
}

function chatFile(id: string): string {
  return join(CHATS_DIRECTORY, `${id}.json`);
}

export function savedChat(id: string): Chat | null {
  const file = chatFile(id);
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, "utf8"));
}

/** The question's first line, cut to fit the chat list */
function chatTitle(question: string): string {
  const [firstLine] = question.trim().split("\n");
  return firstLine.length > TITLE_LENGTH ? `${firstLine.slice(0, TITLE_LENGTH - 1)}…` : firstLine;
}

export function newChat(id: string, game: string, question: string): Chat {
  const now = new Date().toISOString();
  return { id, game, title: chatTitle(question), archived: false, sessionId: null, contextTokens: 0, updatedAt: now, turns: [] };
}

export function saveChat(chat: Chat): void {
  mkdirSync(CHATS_DIRECTORY, { recursive: true });
  writeFileSync(chatFile(chat.id), `${JSON.stringify(chat, null, 2)}\n`);
}

/** The game's chats, the one most recently asked in first */
export function gameChats(game: string): Chat[] {
  if (!existsSync(CHATS_DIRECTORY)) return [];
  const files = readdirSync(CHATS_DIRECTORY).filter((file) => file.endsWith(".json"));
  const chats: Chat[] = files.map((file) => JSON.parse(readFileSync(join(CHATS_DIRECTORY, file), "utf8")));
  const inGame = chats.filter((chat) => chat.game === game);
  return inGame.sort((first, second) => second.updatedAt.localeCompare(first.updatedAt));
}
