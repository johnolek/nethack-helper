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
});

describe("reading the discoveries list", () => {
  it("returns the window's lines and leaves the game's page as it was", async () => {
    startFakeGame({ lines: ["Discoveries, by order of discovery within each class", "scroll of identify (FOO)"] });
    const { readDiscoveriesList } = await import("./discoveries-list");
    const read = readDiscoveriesList();
    await vi.advanceTimersByTimeAsync(10);
    expect(await read).toBe("Discoveries, by order of discovery within each class\nscroll of identify (FOO)");
    expect(document.querySelector(".dialog-backdrop")).toBeNull();
    expect(document.documentElement.classList.contains("pocket-nethack-reading-list")).toBe(false);
  });

  it("gives up with null when the window never appears", async () => {
    startFakeGame({ lines: [], windowNeverAppears: true });
    const { readDiscoveriesList } = await import("./discoveries-list");
    const read = readDiscoveriesList();
    await vi.advanceTimersByTimeAsync(3000);
    expect(await read).toBeNull();
    expect(document.documentElement.classList.contains("pocket-nethack-reading-list")).toBe(false);
  });
});
