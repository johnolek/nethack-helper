import { describe, expect, it } from "vitest";
import { addressMessage, CLOSE_MESSAGE, isAddressMessage, isShortcutMessage, shortcutMessage } from "./embedded";

describe("the messages between the frame and the page around it", () => {
  it("knows its own address message", () => {
    const message = addressMessage("#/monster/jackal");
    expect(message.hash).toBe("#/monster/jackal");
    expect(isAddressMessage(message)).toBe(true);
    expect(isShortcutMessage(message)).toBe(false);
  });

  it("knows its own shortcut message", () => {
    const shortcut = { code: "KeyK", meta: true, ctrl: false, alt: false, shift: false };
    const message = shortcutMessage(shortcut);
    expect(message.shortcut).toEqual(shortcut);
    expect(isShortcutMessage(message)).toBe(true);
    expect(isAddressMessage(message)).toBe(false);
  });

  it("takes no other message for either", () => {
    for (const data of [CLOSE_MESSAGE, null, undefined, 3, { type: "something-else" }]) {
      expect(isAddressMessage(data)).toBe(false);
      expect(isShortcutMessage(data)).toBe(false);
    }
  });
});
