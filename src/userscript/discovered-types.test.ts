// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startFakeGame } from "./fake-game";
import { stubScriptGlobals } from "./stub-script-globals";

beforeEach(() => {
  stubScriptGlobals();
  vi.resetModules();
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function pressKey(): void {
  document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "j", bubbles: true, cancelable: true }));
}

describe("an automatic read of the discoveries list", () => {
  it("waits until the player has stopped typing for 400 ms", async () => {
    const game = startFakeGame({ lines: ["Discoveries, by order of discovery within each class"] });
    const { keepListCurrent, tidyOnListRead } = await import("./discovered-types");
    const lines = ["a - a scroll labeled FOO"];
    tidyOnListRead(() => keepListCurrent(lines));
    keepListCurrent([]);
    pressKey();
    await vi.advanceTimersByTimeAsync(100);
    keepListCurrent(lines);
    await vi.advanceTimersByTimeAsync(100);
    keepListCurrent(lines);
    await vi.advanceTimersByTimeAsync(199);
    expect(game.infoPresses).toBe(0);
    await vi.advanceTimersByTimeAsync(200);
    expect(game.infoPresses).toBe(1);
  });

  it("stops after three reads that fail", async () => {
    const game = startFakeGame({ lines: [], windowNeverAppears: true });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { keepListCurrent, tidyOnListRead } = await import("./discovered-types");
    const lines = ["a - a scroll labeled FOO"];
    tidyOnListRead(() => keepListCurrent(lines));
    keepListCurrent(lines);
    await vi.advanceTimersByTimeAsync(60_000);
    keepListCurrent(lines);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(game.infoPresses).toBe(3);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("waits while a dialog is open, without counting it as a failure", async () => {
    const game = startFakeGame({ lines: ["Discoveries, by order of discovery within each class"] });
    const { keepListCurrent, latestList, tidyOnListRead } = await import("./discovered-types");
    const lines = ["a - a scroll labeled FOO"];
    tidyOnListRead(() => keepListCurrent(lines));
    const backdrop = document.createElement("div");
    backdrop.className = "dialog-backdrop";
    document.body.append(backdrop);
    keepListCurrent(lines);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(game.infoPresses).toBe(0);
    backdrop.remove();
    await vi.advanceTimersByTimeAsync(2100);
    expect(game.infoPresses).toBe(1);
    expect(latestList()).toBe("Discoveries, by order of discovery within each class");
  });

  it("waits while the game's Settings panel is open, without counting it as a failure", async () => {
    const game = startFakeGame({ lines: ["Discoveries, by order of discovery within each class"] });
    const { keepListCurrent, latestList, tidyOnListRead } = await import("./discovered-types");
    const lines = ["a - a scroll labeled FOO"];
    tidyOnListRead(() => keepListCurrent(lines));
    const backdrop = document.createElement("div");
    backdrop.className = "settings-backdrop";
    document.body.append(backdrop);
    keepListCurrent(lines);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(game.infoPresses).toBe(0);
    backdrop.remove();
    await vi.advanceTimersByTimeAsync(2100);
    expect(game.infoPresses).toBe(1);
    expect(latestList()).toBe("Discoveries, by order of discovery within each class");
  });
});
