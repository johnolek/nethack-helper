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

export interface AskHandlers {
  /** Gets the whole answer so far each time more arrives */
  onText: (answer: string) => void;
  onDone: () => void;
  onFailure: (failure: AskFailure) => void;
}

function failure(status: number): AskFailure | null {
  if (status === 200) return null;
  return status === 401 ? "token" : "refused";
}

function finish(status: number, handlers: AskHandlers): void {
  const failed = failure(status);
  if (failed) handlers.onFailure(failed);
  else handlers.onDone();
}

/** What ask/server.ts reads from the request */
export interface Question {
  question: string;
  state: string;
  character: string;
  turn: number | null;
  /** Starts a new conversation */
  fresh: boolean;
}

/** @returns Stops the request */
export function ask(question: Question, handlers: AskHandlers): () => void {
  const request = GM_xmlhttpRequest({
    method: "POST",
    url: ASK_URL,
    headers: { "Content-Type": "application/json", "X-Ask-Token": savedToken() },
    data: JSON.stringify(question),
    onprogress: (response) => {
      if (response.status === 200) handlers.onText(response.responseText);
    },
    onload: (response) => {
      if (response.status === 200) handlers.onText(response.responseText);
      finish(response.status, handlers);
    },
    onerror: () => handlers.onFailure("unreachable"),
  });
  return () => request.abort();
}
