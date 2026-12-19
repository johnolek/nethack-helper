import { afterEach, describe, expect, it, vi } from "vitest";
import type { AnswerEvent } from "./ask-request";

interface Sent {
  onprogress?: (response: { status: number; responseText: string }) => void;
  onload?: (response: { status: number; responseText: string }) => void;
}

/** @returns The requests the script has sent, oldest first */
function stubManager(): Sent[] {
  const sent: Sent[] = [];
  vi.stubGlobal("GM_getValue", () => "token");
  vi.stubGlobal("GM_xmlhttpRequest", (details: Sent) => sent.push(details));
  return sent;
}

afterEach(() => vi.unstubAllGlobals());

describe("a request to the Ask server", () => {
  it("is refused when the body of a 200 is not JSON", async () => {
    const sent = stubManager();
    const { listChats } = await import("./ask-request");
    const chats = listChats("offline Tester wizard");
    sent[0].onload?.({ status: 200, responseText: "<html>another server</html>" });
    expect(await chats).toBe("refused");
  });

  it("skips a line of the answer that is not JSON and still ends", async () => {
    const sent = stubManager();
    const { ask } = await import("./ask-request");
    const events: AnswerEvent[] = [];
    const answer = ask({ chatId: "1", game: "g", question: "q", state: "s" }, (event) => events.push(event));
    const body = '{"type":"text","text":"one"}\nnot json\n{"type":"text","text":"two"}\n';
    sent[0].onload?.({ status: 200, responseText: body });
    expect(await answer).toBeNull();
    expect(events).toEqual([
      { type: "text", text: "one" },
      { type: "text", text: "two" },
    ]);
  });
});
