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

describe("the saved search shortcut", () => {
  it("is Cmd+K on a Mac until one is saved", async () => {
    vi.stubGlobal("navigator", { platform: "MacIntel" });
    const { savedShortcut } = await import("./search-shortcut-setting");
    expect(savedShortcut()).toEqual({ code: "KeyK", meta: true, ctrl: false, alt: false, shift: false });
  });

  it("is the one saved, under one key that starts with the script's name", async () => {
    const { savedShortcut, saveShortcut } = await import("./search-shortcut-setting");
    const shortcut = { code: "KeyJ", meta: false, ctrl: true, alt: true, shift: false };
    saveShortcut(shortcut);
    expect(savedShortcut()).toEqual(shortcut);
    expect([...stored.keys()]).toEqual(["pocket-nethack-search-shortcut"]);
  });
});
