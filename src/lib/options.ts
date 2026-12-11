// The game's options joined with their hand-written notes, and the config lines a set of choices makes.
import generatedStatements from "../data/generated/config-statements.json";
import generatedOptions from "../data/generated/options.json";
import type { ConfigStatement, GameOption } from "../data/game-data";
import { OPTION_NOTES, OPTION_TIERS, STATEMENT_ROWS } from "../data/option-notes";
import type { ChoiceControl, LinesControl, OptionTier, SetControl, SwitchControl, TextControl, TypedLine } from "../data/option-notes";

export type { TypedLine };

/** The kinds of config file line, in the order the game tries them */
export const CONFIG_STATEMENTS = generatedStatements as ConfigStatement[];

function statementOption(name: string): GameOption {
  const statement = CONFIG_STATEMENTS.find((configStatement) => configStatement.name === name);
  if (!statement) throw new Error(`no config statement named ${name}`);
  return { name, kind: "statement", section: "Advanced", setIn: "config", guidebook: statement.guidebook };
}

export const GAME_OPTIONS = [...(generatedOptions as GameOption[]), ...STATEMENT_ROWS.map(statementOption)];

/** How the page sets an option. "none" is an option an OPTIONS line cannot set. */
export type OptionControl = { kind: "none" } | { kind: "boolean" } | ChoiceControl | SetControl | TextControl | SwitchControl | LinesControl;

export interface OptionRow {
  option: GameOption;
  tip: string;
  control: OptionControl;
  /** A boolean's value when nothing sets it, where the game has one */
  startsOn?: boolean;
  /** The config statement that sets the row */
  statement?: string;
}

/** What the reader chose for one option: on or off, one value, the values picked from a set, or typed lines */
export type OptionSetting = boolean | string | string[] | TypedLine[];
/** The reader's choices by option name. An option that is not in it is left out of the config file. */
export type OptionSettings = Record<string, OptionSetting>;

const UNTYPED: TextControl = { kind: "text", placeholder: "value" };

function controlFor(option: GameOption): OptionControl {
  const playersCannotSet = ["sysconf", "wizard", "hidden"].includes(option.setIn);
  if (playersCannotSet) return { kind: "none" };
  const control = OPTION_NOTES[option.name]?.control;
  if (control) return control;
  if (option.kind === "statement") return { kind: "none" };
  return option.kind === "boolean" ? { kind: "boolean" } : UNTYPED;
}

function conditionTip(option: GameOption): string {
  return option.statusWord ? `The status line shows ${option.statusWord}.` : "";
}

function statementFor(option: GameOption, control: OptionControl): string | undefined {
  if (control.kind === "lines") return control.statement;
  if (STATEMENT_ROWS.includes(option.name)) return option.name;
  return OPTION_NOTES[option.name]?.statement;
}

function rowFor(name: string): OptionRow {
  const option = GAME_OPTIONS.find((gameOption) => gameOption.name === name);
  if (!option) throw new Error(`no option named ${name}`);
  const tip = OPTION_NOTES[name]?.tip ?? option.guidebook ?? option.description ?? conditionTip(option);
  const startsOn = OPTION_NOTES[name]?.asked ? undefined : option.on;
  const control = controlFor(option);
  return { option, tip, control, startsOn, statement: statementFor(option, control) };
}

export const TIER_ORDER: OptionTier[] = ["most", "often", "sometimes", "rarely", "conditions", "interface", "elsewhere"];

export const OPTION_ROWS: Record<OptionTier, OptionRow[]> = {
  most: OPTION_TIERS.most.map(rowFor),
  often: OPTION_TIERS.often.map(rowFor),
  sometimes: OPTION_TIERS.sometimes.map(rowFor),
  rarely: OPTION_TIERS.rarely.map(rowFor),
  conditions: OPTION_TIERS.conditions.map(rowFor),
  interface: OPTION_TIERS.interface.map(rowFor),
  elsewhere: OPTION_TIERS.elsewhere.map(rowFor),
};

/** The values of a set that are in effect: the reader's, or the game's own when the reader chose none */
export function chosenValues(control: SetControl, setting: OptionSetting | undefined): string[] {
  return Array.isArray(setting) ? (setting as string[]) : control.defaults;
}

/** The lines the reader typed for an option that takes any number of them */
export function typedLines(setting: OptionSetting | undefined): TypedLine[] {
  return Array.isArray(setting) ? (setting as TypedLine[]) : [];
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
function optionText(row: OptionRow, setting: OptionSetting): string | null {
  const name = row.option.name;
  if (typeof setting === "boolean") return setting ? name : `!${name}`;
  if (typeof setting === "string") {
    // the game ends an option at a comma and has no way to write one inside a value
    const typed = setting.replaceAll(",", "").trim();
    return typed ? `${name}:${typed}` : null;
  }
  if (row.control.kind !== "set") return null;
  const value = setValue(row.control, setting as string[]);
  return value === null ? null : `${name}:${value}`;
}

function linesFrom(control: LinesControl, typed: TypedLine[]): string[] {
  const filled = typed.filter((typedLine) => typedLine.text.trim());
  return filled.map((typedLine) => control.line(typedLine.text.trim(), typedLine.choice));
}

/** The line for a statement that has a text box */
function statementLines(row: OptionRow, setting: OptionSetting): string[] {
  const typed = typeof setting === "string" ? setting.trim() : "";
  return typed ? [`${row.option.name}=${typed}`] : [];
}

/** The config file lines one option's setting makes */
export function configLines(row: OptionRow, setting: OptionSetting | undefined): string[] {
  if (setting === undefined || row.control.kind === "none") return [];
  if (row.control.kind === "lines") return linesFrom(row.control, typedLines(setting));
  if (row.option.kind === "statement") return statementLines(row, setting);
  const text = optionText(row, setting);
  return text === null ? [] : [`OPTIONS=${text}`];
}

/** Whether two settings of one option write the same config lines */
export function writeSameLines(row: OptionRow, first: OptionSetting | undefined, second: OptionSetting | undefined): boolean {
  const firstLines = configLines(row, first);
  const secondLines = configLines(row, second);
  return firstLines.join("\n") === secondLines.join("\n");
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
  return rows.flatMap((row) => configLines(row, settings[row.option.name]));
}

const KEPT_LINES_HEADING = "# Not supported here. Kept from imported config.";

/** The whole config file: the lines for the settings, then the imported lines the page has no control for */
export function configFileLines(settings: OptionSettings, keptLines: string[]): string[] {
  const lines = optionLines(settings);
  return keptLines.length > 0 ? [...lines, KEPT_LINES_HEADING, ...keptLines] : lines;
}
