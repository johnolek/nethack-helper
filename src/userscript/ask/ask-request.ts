// Sends a question to the Ask server on this computer and streams its answer back
// The address the server in ask/server.ts listens on
const ASK_URL = "http://127.0.0.1:3590/ask";
const TOKEN_KEY = "token";

/** Violentmonkey keeps it in its own storage, which nethack.app's scripts can't read */
export function savedToken(): string {
  return GM_getValue(TOKEN_KEY, "");
}

export function saveToken(token: string): void {
  GM_setValue(TOKEN_KEY, token.trim());
}

export type AskFailure = "unreachable" | "token" | "refused";

/** What ask/server.ts reads from the request */
export interface Question {
  question: string;
  state: string;
  character: string;
  turn: number | null;
  /** Starts a new conversation */
  fresh: boolean;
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

/** Each progress call has the whole response so far. Only complete lines are read, once each. */
function lineReader(onEvent: (event: AnswerEvent) => void): (responseText: string) => void {
  let readUpTo = 0;
  return (responseText) => {
    const end = responseText.lastIndexOf("\n") + 1;
    if (end <= readUpTo) return;
    const lines = responseText.slice(readUpTo, end).split("\n").filter(Boolean);
    readUpTo = end;
    for (const line of lines) onEvent(JSON.parse(line));
  };
}

/** @returns Null once the answer is complete */
export function ask(question: Question, onEvent: (event: AnswerEvent) => void): Promise<AskFailure | null> {
  const readLines = lineReader(onEvent);
  return new Promise((resolve) => {
    GM_xmlhttpRequest({
      method: "POST",
      url: ASK_URL,
      headers: { "Content-Type": "application/json", "X-Ask-Token": savedToken() },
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
