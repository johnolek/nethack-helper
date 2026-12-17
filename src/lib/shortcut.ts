// A key pressed with modifiers, as a record that can be saved and compared with a key press
import { isApplePlatform } from "./platform";

export interface Shortcut {
  /** The key's place on the keyboard, as KeyboardEvent.code names it: "KeyK", "F2" */
  code: string;
  meta: boolean;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
}

/** What a key press must carry to be compared with a shortcut */
export type KeyPress = Pick<KeyboardEvent, "code" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">;

const MODIFIER_KEY = /^(Meta|Control|Alt|Shift|OS)(Left|Right)?$/;
const FUNCTION_KEY = /^F\d+$/;
const APPLE_SIGNS = { ctrl: "⌃", alt: "⌥", shift: "⇧", meta: "⌘" };
const NAMES = { ctrl: "Ctrl", alt: "Alt", shift: "Shift", meta: "Win" };
const MODIFIERS = ["ctrl", "alt", "shift", "meta"] as const;
const PUNCTUATION: Record<string, string> = {
  Slash: "/", Backslash: "\\", Period: ".", Comma: ",", Semicolon: ";", Quote: "'",
  BracketLeft: "[", BracketRight: "]", Minus: "-", Equal: "=", Backquote: "`",
};

/** The key with Cmd where the keyboard has a Command key, with Ctrl elsewhere */
export function commandShortcut(code: string): Shortcut {
  const apple = isApplePlatform();
  return { code, meta: apple, ctrl: !apple, alt: false, shift: false };
}

/** The key with Ctrl+Cmd on a Mac and Ctrl+Alt elsewhere */
export function controlCommandShortcut(code: string): Shortcut {
  const apple = isApplePlatform();
  return { code, meta: apple, ctrl: true, alt: !apple, shift: false };
}

/**
 * @returns null for a press that can't be a shortcut: a modifier key on its own, or a key the game
 *   takes as a command. Shift with a letter is a command, so Shift doesn't count as a modifier here.
 */
export function shortcutFrom(press: KeyPress): Shortcut | null {
  if (MODIFIER_KEY.test(press.code)) return null;
  const modified = press.metaKey || press.ctrlKey || press.altKey;
  if (!modified && !FUNCTION_KEY.test(press.code)) return null;
  return { code: press.code, meta: press.metaKey, ctrl: press.ctrlKey, alt: press.altKey, shift: press.shiftKey };
}

export function matchesShortcut(press: KeyPress, shortcut: Shortcut): boolean {
  return (
    press.code === shortcut.code &&
    press.metaKey === shortcut.meta &&
    press.ctrlKey === shortcut.ctrl &&
    press.altKey === shortcut.alt &&
    press.shiftKey === shortcut.shift
  );
}

/** "KeyK" is "K", "Digit1" is "1" and "Slash" is "/". Any other key keeps its name: "F2", "Enter". */
function keyName(code: string): string {
  return PUNCTUATION[code] ?? code.replace(/^(Key|Digit)(?=.$)/, "");
}

/** "⌥⌘K" where the keyboard has a Command key, "Ctrl+Alt+K" elsewhere */
export function shortcutText(shortcut: Shortcut): string {
  const held = MODIFIERS.filter((modifier) => shortcut[modifier]);
  if (isApplePlatform()) return held.map((modifier) => APPLE_SIGNS[modifier]).join("") + keyName(shortcut.code);
  return [...held.map((modifier) => NAMES[modifier]), keyName(shortcut.code)].join("+");
}
