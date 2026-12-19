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

  it("waits for the window when an earlier read left the nothing-discovered line in the feed", async () => {
    startFakeGame({ lines: ["Discoveries, by order of discovery within each class"] });
    const feed = document.createElement("div");
    feed.className = "messages";
    feed.innerHTML = `<div class="message current">You haven't discovered anything yet...</div>`;
    document.querySelector(".app")!.append(feed);
    const { readDiscoveriesList } = await import("./discoveries-list");
    const read = readDiscoveriesList();
    await vi.advanceTimersByTimeAsync(10);
    expect(await read).toBe("Discoveries, by order of discovery within each class");
  });

  it("returns an empty list when the game prints that nothing is discovered", async () => {
    startFakeGame({ lines: [], windowNeverAppears: true });
    const feed = document.createElement("div");
    feed.className = "messages";
    document.querySelector(".app")!.append(feed);
    const { readDiscoveriesList } = await import("./discoveries-list");
    const read = readDiscoveriesList();
    await vi.advanceTimersByTimeAsync(10);
    feed.innerHTML = `<div class="message current">You haven't discovered anything yet...</div>`;
    await vi.advanceTimersByTimeAsync(10);
    expect(await read).toBe("");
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

describe("two userscripts reading at once", () => {
  it("lets one read and gives the other null", async () => {
    const game = startFakeGame({ lines: ["Discoveries, by order of discovery within each class"] });
    const pocketNethack = await import("./discoveries-list");
    vi.resetModules();
    const ask = await import("./discoveries-list");
    const first = pocketNethack.readDiscoveriesList();
    const second = ask.readDiscoveriesList();
    await vi.advanceTimersByTimeAsync(10);
    expect(await first).toBe("Discoveries, by order of discovery within each class");
    expect(await second).toBeNull();
    expect(game.infoPresses).toBe(1);
  });

  it("tells the other userscript a read is under way", async () => {
    startFakeGame({ lines: ["Discoveries, by order of discovery within each class"] });
    const pocketNethack = await import("./discoveries-list");
    vi.resetModules();
    const ask = await import("./discoveries-list");
    let seenByAsk = false;
    const read = pocketNethack.readHidden(async () => {
      seenByAsk = ask.isReadingList();
      return "";
    });
    await vi.advanceTimersByTimeAsync(10);
    await read;
    expect(seenByAsk).toBe(true);
    expect(ask.isReadingList()).toBe(false);
  });
});

describe("a key pressed during a hidden read", () => {
  function pressKey(target: Element, key: string): KeyboardEvent {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
  }

  it("never reaches the game", async () => {
    const game = startFakeGame({ lines: [] });
    const { readHidden, startReadKeyGuard } = await import("./discoveries-list");
    startReadKeyGuard();
    let pressed: KeyboardEvent | null = null;
    const read = readHidden(async () => {
      pressed = pressKey(document.body, "j");
      return "";
    });
    await vi.advanceTimersByTimeAsync(10);
    await read;
    expect(game.keys).toEqual([]);
    expect(pressed!.defaultPrevented).toBe(true);
  });

  it("reaches the game once the read is over, even after a read that threw", async () => {
    const game = startFakeGame({ lines: [] });
    const { readHidden, startReadKeyGuard } = await import("./discoveries-list");
    startReadKeyGuard();
    const read = readHidden(async () => "");
    await vi.advanceTimersByTimeAsync(10);
    await read;
    pressKey(document.body, "j");
    const failing = readHidden(async () => {
      throw new Error("The window changed");
    });
    const settled = failing.catch(() => null);
    await vi.advanceTimersByTimeAsync(10);
    await settled;
    pressKey(document.body, "k");
    expect(game.keys).toEqual(["j", "k"]);
  });

  it("still types in the script's window", async () => {
    startFakeGame({ lines: [] });
    const { readHidden, startReadKeyGuard } = await import("./discoveries-list");
    startReadKeyGuard();
    const box = document.createElement("div");
    box.className = "pocket-nethack pocket-nethack-modal";
    const field = document.createElement("textarea");
    box.append(field);
    document.body.append(box);
    let pressed: KeyboardEvent | null = null;
    const read = readHidden(async () => {
      pressed = pressKey(field, "j");
      return "";
    });
    await vi.advanceTimersByTimeAsync(10);
    await read;
    expect(pressed!.defaultPrevented).toBe(false);
  });

  it("never reaches the game from a button the script added", async () => {
    const game = startFakeGame({ lines: [] });
    const { readHidden, startReadKeyGuard } = await import("./discoveries-list");
    startReadKeyGuard();
    const button = document.createElement("button");
    button.className = "pocket-nethack";
    document.body.append(button);
    const read = readHidden(async () => {
      pressKey(button, "j");
      return "";
    });
    await vi.advanceTimersByTimeAsync(10);
    await read;
    expect(game.keys).toEqual([]);
  });
});
