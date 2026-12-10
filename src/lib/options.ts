// The game's options joined with their hand-written notes, and the config lines a set of choices makes.
import generatedOptions from "../data/generated/options.json";
import type { GameOption } from "../data/game-data";
import { OPTION_NOTES, OPTION_TIERS } from "../data/option-notes";
import type { ChoiceControl, OptionTier, SetControl, SwitchControl, TextControl } from "../data/option-notes";

export const GAME_OPTIONS = generatedOptions as GameOption[];

/** How the page sets an option. "none" is an option an OPTIONS line cannot set. */
export type OptionControl = { kind: "none" } | { kind: "boolean" } | ChoiceControl | SetControl | TextControl | SwitchControl;

export interface OptionRow {
  option: GameOption;
  tip: string;
  control: OptionControl;
  /** A boolean's value when nothing sets it, where the game has one */
  startsOn?: boolean;
}

/** What the reader chose for one option: on or off, one value, or the values picked from a set */
export type OptionSetting = boolean | string | string[];
/** The reader's choices by option name. An option that is not in it is left out of the config file. */
export type OptionSettings = Record<string, OptionSetting>;

const UNTYPED: TextControl = { kind: "text", placeholder: "value" };

function controlFor(option: GameOption): OptionControl {
  const hasOwnLine = option.kind === "statement" || option.kind === "prefix";
  const playersCannotSet = ["sysconf", "wizard", "hidden"].includes(option.setIn);
  if (hasOwnLine || playersCannotSet) return { kind: "none" };
  if (option.kind === "boolean") return { kind: "boolean" };
  return OPTION_NOTES[option.name]?.control ?? UNTYPED;
}

function rowFor(name: string): OptionRow {
  const option = GAME_OPTIONS.find((gameOption) => gameOption.name === name);
  if (!option) throw new Error(`no option named ${name}`);
  const tip = OPTION_NOTES[name]?.tip ?? option.guidebook ?? option.description ?? "";
  const startsOn = OPTION_NOTES[name]?.asked ? undefined : option.on;
  return { option, tip, control: controlFor(option), startsOn };
}

export const TIER_ORDER: OptionTier[] = ["most", "often", "sometimes", "rarely", "interface", "elsewhere"];

export const OPTION_ROWS: Record<OptionTier, OptionRow[]> = {
  most: OPTION_TIERS.most.map(rowFor),
  often: OPTION_TIERS.often.map(rowFor),
  sometimes: OPTION_TIERS.sometimes.map(rowFor),
  rarely: OPTION_TIERS.rarely.map(rowFor),
  interface: OPTION_TIERS.interface.map(rowFor),
  elsewhere: OPTION_TIERS.elsewhere.map(rowFor),
};

/** The values of a set that are in effect: the reader's, or the game's own when the reader chose none */
export function chosenValues(control: SetControl, setting: OptionSetting | undefined): string[] {
  return Array.isArray(setting) ? setting : control.defaults;
}

function sameValues(first: string[], second: string[]): boolean {
  return first.length === second.length && first.every((value) => second.includes(value));
}

function setValue(control: SetControl, chosen: string[]): string | null {
  if (sameValues(chosen, control.defaults)) return null;
  if (chosen.length === 0) return control.none ?? null;
  const inListedOrder = control.values.filter((value) => chosen.includes(value.value));
  return inListedOrder.map((value) => value.value).join(control.join);
}

/** What follows "OPTIONS=" for one option, or null when the setting leaves the option as the game has it */
export function optionText(row: OptionRow, setting: OptionSetting | undefined): string | null {
  const name = row.option.name;
  if (setting === undefined || row.control.kind === "none") return null;
  if (typeof setting === "boolean") return setting ? name : `!${name}`;
  if (Array.isArray(setting)) {
    if (row.control.kind !== "set") return null;
    const value = setValue(row.control, setting);
    return value === null ? null : `${name}:${value}`;
  }
  // the game ends an option at a comma and has no way to write one inside a value
  const typed = setting.replaceAll(",", "").trim();
  return typed ? `${name}:${typed}` : null;
}

/** windowtype decides which other options exist, so its line has to come first */
function windowTypeFirst(rows: OptionRow[]): OptionRow[] {
  const windowType = rows.filter((row) => row.option.name === "windowtype");
  const others = rows.filter((row) => row.option.name !== "windowtype");
  return [...windowType, ...others];
}

/**
 * The config file lines for the settings, one option to a line.
 * The game reads a line of several options from right to left, so one to a line keeps the order they are listed in.
 */
export function optionLines(settings: OptionSettings): string[] {
  const rows = windowTypeFirst(TIER_ORDER.flatMap((tier) => OPTION_ROWS[tier]));
  const texts = rows.map((row) => optionText(row, settings[row.option.name]));
  const set = texts.filter((text) => text !== null);
  return set.map((text) => `OPTIONS=${text}`);
}
