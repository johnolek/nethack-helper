import { afterEach, describe, expect, it, vi } from "vitest";
import { defaultSearchShortcut, matchesShortcut, shortcutFrom, shortcutText, type KeyPress } from "./shortcut";

function press(code: string, held: Partial<KeyPress> = {}): KeyPress {
  return { code, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...held };
}

function onPlatform(platform: string): void {
  vi.stubGlobal("navigator", { platform });
}

afterEach(() => vi.unstubAllGlobals());

describe("defaultSearchShortcut", () => {
  it("is Cmd+K on a Mac", () => {
    onPlatform("MacIntel");
    expect(defaultSearchShortcut()).toEqual({ code: "KeyK", meta: true, ctrl: false, alt: false, shift: false });
  });

  it("is Ctrl+K elsewhere", () => {
    onPlatform("Win32");
    expect(defaultSearchShortcut()).toEqual({ code: "KeyK", meta: false, ctrl: true, alt: false, shift: false });
  });
});

describe("shortcutFrom", () => {
  it("takes a key pressed with Ctrl, Alt or Cmd", () => {
    expect(shortcutFrom(press("KeyJ", { ctrlKey: true }))).toEqual({ code: "KeyJ", meta: false, ctrl: true, alt: false, shift: false });
    expect(shortcutFrom(press("Slash", { altKey: true, shiftKey: true }))).toEqual({ code: "Slash", meta: false, ctrl: false, alt: true, shift: true });
    expect(shortcutFrom(press("KeyP", { metaKey: true }))).toEqual({ code: "KeyP", meta: true, ctrl: false, alt: false, shift: false });
  });

  it("takes a function key on its own", () => {
    expect(shortcutFrom(press("F2"))).toEqual({ code: "F2", meta: false, ctrl: false, alt: false, shift: false });
  });

  it("refuses a plain key and a key with only Shift", () => {
    expect(shortcutFrom(press("KeyK"))).toBeNull();
    expect(shortcutFrom(press("KeyK", { shiftKey: true }))).toBeNull();
  });

  it("refuses a modifier key pressed on its way to a combination", () => {
    expect(shortcutFrom(press("ControlLeft", { ctrlKey: true }))).toBeNull();
    expect(shortcutFrom(press("MetaRight", { metaKey: true }))).toBeNull();
    expect(shortcutFrom(press("AltLeft", { altKey: true }))).toBeNull();
  });
});

describe("matchesShortcut", () => {
  const shortcut = { code: "KeyK", meta: false, ctrl: true, alt: false, shift: false };

  it("matches the same key with the same modifiers", () => {
    expect(matchesShortcut(press("KeyK", { ctrlKey: true }), shortcut)).toBe(true);
  });

  it("refuses another key, a missing modifier and an extra one", () => {
    expect(matchesShortcut(press("KeyJ", { ctrlKey: true }), shortcut)).toBe(false);
    expect(matchesShortcut(press("KeyK"), shortcut)).toBe(false);
    expect(matchesShortcut(press("KeyK", { ctrlKey: true, shiftKey: true }), shortcut)).toBe(false);
  });
});

describe("shortcutText", () => {
  it("uses the Mac's signs on a Mac", () => {
    onPlatform("MacIntel");
    expect(shortcutText({ code: "KeyK", meta: true, ctrl: false, alt: false, shift: false })).toBe("⌘K");
    expect(shortcutText({ code: "Digit1", meta: true, ctrl: true, alt: true, shift: true })).toBe("⌃⌥⇧⌘1");
  });

  it("spells the modifiers out elsewhere", () => {
    onPlatform("Win32");
    expect(shortcutText({ code: "KeyK", meta: false, ctrl: true, alt: false, shift: false })).toBe("Ctrl+K");
    expect(shortcutText({ code: "Slash", meta: false, ctrl: true, alt: true, shift: false })).toBe("Ctrl+Alt+Slash");
    expect(shortcutText({ code: "F2", meta: false, ctrl: false, alt: false, shift: false })).toBe("F2");
  });
});
