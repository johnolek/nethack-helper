// Talks to the Ask server on this computer: sends questions and streams their answers back, and lists and archives chats
// The address the server in ask/server.ts listens on
const SERVER_URL = "http://127.0.0.1:3590";
const TOKEN_KEY = "token";

/** Kept in Violentmonkey's storage for this script, apart from nethack.app's localStorage */
export function savedToken(): string {
  return GM_getValue(TOKEN_KEY, "");
}

export function saveToken(token: string): void {
  GM_setValue(TOKEN_KEY, token.trim());
}

export type AskFailure = "unreachable" | "token" | "refused" | "state";

/** What ask/server.ts reads from the request */
export interface Question {
  chatId: string;
  /** The game the chat belongs to */
  game: string;
  question: string;
  state: string;
}

/** A question and its answer, as ask/chats.ts saves them */
export interface SavedTurn {
  question: string;
  answer: string;
  failed: boolean;
}

/** A chat as ask/chats.ts saves it, with only the fields the box reads */
export interface SavedChat {
  id: string;
  game: string;
  title: string;
  archived: boolean;
  turns: SavedTurn[];
}

/** One line of the server's answer, as ask/server.ts sends it */
export type AnswerEvent =
  | { type: "text"; text: string }
  | { type: "thinking" }
  | { type: "tool"; name: string; input: Record<string, unknown> };

function failure(status: number): AskFailure | null {
  if (status === 200) return null;
  return status === 401 ? "token" : "refused";
}

function requestHeaders(): Record<string, string> {
  return { "Content-Type": "application/json", "X-Ask-Token": savedToken() };
}

function parsedBody<T>(responseText: string): T | AskFailure {
  try {
    return JSON.parse(responseText) as T;
  } catch {
    return "refused";
  }
}

function answerEvent(line: string): AnswerEvent | null {
  try {
    return JSON.parse(line) as AnswerEvent;
  } catch {
    return null;
  }
}

/** A request whose whole answer is one JSON value */
function jsonRequest<T>(method: string, path: string, body?: unknown): Promise<T | AskFailure> {
  return new Promise((resolve) => {
    GM_xmlhttpRequest({
      method,
      url: `${SERVER_URL}${path}`,
      headers: requestHeaders(),
      data: body === undefined ? undefined : JSON.stringify(body),
      onload: (response) => resolve(failure(response.status) ?? parsedBody<T>(response.responseText)),
      onerror: () => resolve("unreachable"),
    });
  });
}

/** The game's chats, the one most recently asked in first */
export function listChats(game: string): Promise<SavedChat[] | AskFailure> {
  return jsonRequest("GET", `/chats?game=${encodeURIComponent(game)}`);
}

export function archiveChat(chatId: string, archived: boolean): Promise<SavedChat | AskFailure> {
  return jsonRequest("POST", "/archive", { chatId, archived });
}

/** Each progress call has the whole response so far. Only complete lines are read, once each. */
function lineReader(onEvent: (event: AnswerEvent) => void): (responseText: string) => void {
  let readUpTo = 0;
  return (responseText) => {
    const end = responseText.lastIndexOf("\n") + 1;
    if (end <= readUpTo) return;
    const lines = responseText.slice(readUpTo, end).split("\n").filter(Boolean);
    readUpTo = end;
    for (const line of lines) {
      const event = answerEvent(line);
      if (event) onEvent(event);
    }
  };
}

/** @returns Null once the answer is complete */
export function ask(question: Question, onEvent: (event: AnswerEvent) => void): Promise<AskFailure | null> {
  const readLines = lineReader(onEvent);
  return new Promise((resolve) => {
    GM_xmlhttpRequest({
      method: "POST",
      url: `${SERVER_URL}/ask`,
      headers: requestHeaders(),
      data: JSON.stringify(question),
      onprogress: (response) => {
        if (response.status === 200) readLines(response.responseText);
      },
      onload: (response) => {
        if (response.status === 200) readLines(response.responseText);
        resolve(failure(response.status));
      },
      onerror: () => resolve("unreachable"),
    });
  });
}
