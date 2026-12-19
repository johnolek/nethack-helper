// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubScriptGlobals } from "../stub-script-globals";

interface Sent {
  url: string;
  onload?: (response: { status: number; responseText: string }) => void;
}

vi.mock("./game-state", () => ({ gameState: vi.fn() }));

afterEach(() => vi.unstubAllGlobals());

async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("a chat's queued questions", () => {
  it("go on after one whose read of the game fails", async () => {
    stubScriptGlobals();
    const sent: Sent[] = [];
    vi.stubGlobal("GM_getValue", () => "token");
    vi.stubGlobal("GM_setValue", () => {});
    vi.stubGlobal("GM_xmlhttpRequest", (details: Sent) => sent.push(details));
    vi.spyOn(console, "error").mockImplementation(() => {});
    Element.prototype.checkVisibility = () => true;
    Element.prototype.scrollIntoView = () => {};
    const { gameState } = await import("./game-state");
    vi.mocked(gameState).mockResolvedValueOnce("first").mockRejectedValueOnce(new Error("no status panel")).mockResolvedValueOnce("third");
    const { openAskBox, submitQuestion } = await import("./ask-box");
    openAskBox();
    sent[0].onload?.({ status: 200, responseText: "[]" });
    await settle();
    const field = document.querySelector<HTMLTextAreaElement>("textarea")!;
    for (const question of ["one", "two", "three"]) {
      field.value = question;
      submitQuestion();
    }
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
