import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubScriptGlobals } from "./stub-script-globals";

let stored = new Map<string, string>();

beforeEach(() => {
  vi.resetModules();
  stored = stubScriptGlobals();
});

afterEach(() => vi.unstubAllGlobals());

describe("a saved shortcut", () => {
  it("is Cmd+K for search and Cmd+/ for the newest name on a Mac until one is saved", async () => {
    vi.stubGlobal("navigator", { platform: "MacIntel" });
    const { savedShortcut } = await import("./shortcut-settings");
    expect(savedShortcut("search")).toEqual({ code: "KeyK", meta: true, ctrl: false, alt: false, shift: false });
    expect(savedShortcut("newestName")).toEqual({ code: "Slash", meta: true, ctrl: false, alt: false, shift: false });
  });

  it("is Ctrl+Cmd+A for ASCII mode on a Mac and Ctrl+Alt+A elsewhere until one is saved", async () => {
    vi.stubGlobal("navigator", { platform: "MacIntel" });
    const { savedShortcut } = await import("./shortcut-settings");
    expect(savedShortcut("ascii")).toEqual({ code: "KeyA", meta: true, ctrl: true, alt: false, shift: false });
    vi.stubGlobal("navigator", { platform: "Win32" });
    expect(savedShortcut("ascii")).toEqual({ code: "KeyA", meta: false, ctrl: true, alt: true, shift: false });
  });

  it("is the one saved for that name, under the key search has always used", async () => {
    const { savedShortcut, saveShortcut } = await import("./shortcut-settings");
    const shortcut = { code: "KeyJ", meta: false, ctrl: true, alt: true, shift: false };
    saveShortcut("search", shortcut);
    expect(savedShortcut("search")).toEqual(shortcut);
    expect(savedShortcut("newestName")).not.toEqual(shortcut);
    expect([...stored.keys()]).toEqual(["pocket-nethack-search-shortcut"]);
  });
});

describe("a bad saved shortcut", () => {
  it("gives the default when it isn't JSON", async () => {
    vi.stubGlobal("navigator", { platform: "MacIntel" });
    stored.set("pocket-nethack-search-shortcut", "{");
    const { savedShortcut } = await import("./shortcut-settings");
    expect(savedShortcut("search")).toEqual({ code: "KeyK", meta: true, ctrl: false, alt: false, shift: false });
  });

  it("gives the default when the browser refuses to read storage", async () => {
    vi.stubGlobal("navigator", { platform: "MacIntel" });
    stubScriptGlobals(true);
    const { savedShortcut } = await import("./shortcut-settings");
    expect(savedShortcut("search")).toEqual({ code: "KeyK", meta: true, ctrl: false, alt: false, shift: false });
  });
});
