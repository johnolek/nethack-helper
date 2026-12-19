// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubScriptGlobals } from "./stub-script-globals";

beforeEach(() => {
  stubScriptGlobals();
  vi.resetModules();
  document.body.replaceChildren();
});

afterEach(() => vi.unstubAllGlobals());

describe("two userscripts with a window open each", () => {
  it("leave the focus in the window opened last", async () => {
    const pocketNethack = await import("./modal");
    vi.resetModules();
    const ask = await import("./modal");
    pocketNethack.startModalKeyGuard();
    ask.startModalKeyGuard();
    let focusMoves = 0;
    document.addEventListener("focusin", () => (focusMoves += 1));
    pocketNethack.openModal(document.createElement("div"), document.createElement("div"), "Pocket NetHack");
    const askPane = document.createElement("div");
    ask.openModal(askPane, document.createElement("div"), "Ask Claude");
    const askWindow = askPane.closest(".pocket-nethack-modal");
    expect(askWindow?.contains(document.activeElement)).toBe(true);
    expect(focusMoves).toBe(2);
  });
});
