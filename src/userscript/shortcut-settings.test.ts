import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const stored = new Map<string, string>();

beforeEach(() => {
  stored.clear();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  });
  // The build puts values in place of these names
  vi.stubGlobal("POCKET_NETHACK_URL", "https://site.test");
  vi.stubGlobal("BUILD_VERSION", "1");
});

afterEach(() => vi.unstubAllGlobals());

describe("a saved shortcut", () => {
  it("is Cmd+K for search and Cmd+/ for the newest name on a Mac until one is saved", async () => {
    vi.stubGlobal("navigator", { platform: "MacIntel" });
    const { savedShortcut } = await import("./shortcut-settings");
    expect(savedShortcut("search")).toEqual({ code: "KeyK", meta: true, ctrl: false, alt: false, shift: false });
    expect(savedShortcut("newestName")).toEqual({ code: "Slash", meta: true, ctrl: false, alt: false, shift: false });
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
