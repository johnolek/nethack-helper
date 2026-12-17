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

function failure(status: number): AskFailure | null {
  if (status === 200) return null;
  return status === 401 ? "token" : "refused";
}

/**
 * @param onText Gets the whole answer so far each time more arrives
 * @returns Null once the answer is complete
 */
export function ask(question: Question, onText: (answer: string) => void): Promise<AskFailure | null> {
  return new Promise((resolve) => {
    GM_xmlhttpRequest({
      method: "POST",
      url: ASK_URL,
      headers: { "Content-Type": "application/json", "X-Ask-Token": savedToken() },
      data: JSON.stringify(question),
      onprogress: (response) => {
        if (response.status === 200) onText(response.responseText);
      },
      onload: (response) => {
        if (response.status === 200) onText(response.responseText);
        resolve(failure(response.status));
      },
      onerror: () => resolve("unreachable"),
    });
  });
}
