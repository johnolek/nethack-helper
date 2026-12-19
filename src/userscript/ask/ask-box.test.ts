// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubScriptGlobals } from "../stub-script-globals";

interface Sent {
  url: string;
  onload?: (response: { status: number; responseText: string }) => void;
}

vi.mock("./game-state", () => ({ gameState: vi.fn() }));

beforeEach(() => {
  vi.resetModules();
  document.body.replaceChildren();
});

afterEach(() => vi.unstubAllGlobals());

async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

/** @returns Every request the box sends, in order */
function stubManager(): Sent[] {
  stubScriptGlobals();
  const sent: Sent[] = [];
  vi.stubGlobal("GM_getValue", () => "token");
  vi.stubGlobal("GM_setValue", () => {});
  vi.stubGlobal("GM_xmlhttpRequest", (details: Sent) => sent.push(details));
  Element.prototype.checkVisibility = () => true;
  Element.prototype.scrollIntoView = () => {};
  return sent;
}

function ask(question: string, submitQuestion: () => void): void {
  const field = document.querySelector<HTMLTextAreaElement>("textarea")!;
  field.value = question;
  submitQuestion();
}

describe("a chat's queued questions", () => {
  it("go on after one whose read of the game fails", async () => {
    const sent = stubManager();
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { gameState } = await import("./game-state");
    vi.mocked(gameState).mockResolvedValueOnce("first").mockRejectedValueOnce(new Error("no status panel")).mockResolvedValueOnce("third");
    const { openAskBox, submitQuestion } = await import("./ask-box");
    openAskBox();
    sent[0].onload?.({ status: 200, responseText: "[]" });
    await settle();
    for (const question of ["one", "two", "three"]) ask(question, submitQuestion);
    await settle();
    const answer = '{"type":"text","text":"ok"}\n';
    sent[1].onload?.({ status: 200, responseText: answer });
    await settle();
    sent[2].onload?.({ status: 200, responseText: answer });
    await settle();
    const asked = sent.filter((request) => request.url.endsWith("/ask"));
    expect(asked).toHaveLength(2);
    const failures = document.querySelectorAll(".pocket-nethack-ask-thread-failure");
    expect(failures).toHaveLength(1);
  });
});

describe("a box whose chat list the server refused", () => {
  it("asks for the list again once a token is saved", async () => {
    const sent = stubManager();
    const { openAskBox } = await import("./ask-box");
    openAskBox();
    sent[0].onload?.({ status: 401, responseText: "" });
    await settle();
    const token = document.querySelector<HTMLInputElement>("input[type=password]")!;
    token.value = "pasted";
    token.dispatchEvent(new Event("change"));
    const listed = sent.filter((request) => request.url.includes("/chats"));
    expect(listed).toHaveLength(2);
  });

  it("sends a question typed under the failure", async () => {
    const sent = stubManager();
    const { gameState } = await import("./game-state");
    vi.mocked(gameState).mockResolvedValue("state");
    const { openAskBox, submitQuestion } = await import("./ask-box");
    openAskBox();
    sent[0].onload?.({ status: 401, responseText: "" });
    await settle();
    ask("one", submitQuestion);
    await settle();
    const asked = sent.filter((request) => request.url.endsWith("/ask"));
    expect(asked).toHaveLength(1);
  });
});

describe("a chat waiting for its answer", () => {
  it("stays open with its question when the list loads again", async () => {
    const sent = stubManager();
    const { gameState } = await import("./game-state");
    vi.mocked(gameState).mockResolvedValue("state");
    const { openAskBox, submitQuestion } = await import("./ask-box");
    openAskBox();
    sent[0].onload?.({ status: 200, responseText: "[]" });
    await settle();
    ask("one", submitQuestion);
    await settle();
    const token = document.querySelector<HTMLInputElement>("input[type=password]")!;
    token.dispatchEvent(new Event("change"));
    sent[2].onload?.({ status: 200, responseText: "[]" });
    await settle();
    sent[1].onload?.({ status: 200, responseText: '{"type":"text","text":"the answer"}\n' });
    await settle();
    const rows = document.querySelectorAll(".pocket-nethack-ask-row");
    expect(rows).toHaveLength(1);
    const answer = document.querySelector(".pocket-nethack-ask-chat .pocket-nethack-ask-thread-answer");
    expect(answer?.textContent).toBe("the answer");
  });
});
