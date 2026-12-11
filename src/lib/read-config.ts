// Reads a config file back into the Options page's settings. It follows src/options.c parseoptions().
import type { ChoiceControl, OptionValue, SetControl, TypedLine } from "../data/option-notes";
import { CONFIG_STATEMENTS, OPTION_ROWS, TIER_ORDER, type OptionRow, type OptionSetting, type OptionSettings } from "./options";

/** One thing a config file says: a value for a control, a line for a row that takes several, or a line kept as written */
type ConfigEntry = { kind: "setting"; name: string; setting: OptionSetting } | { kind: "typedLine"; name: string; typedLine: TypedLine } | { kind: "kept"; line: string };

const MIN_NAME_LENGTH = 3;
const ON_WORDS = ["true", "yes", "on"];
const OFF_WORDS = ["false", "no", "off"];

const ROWS = TIER_ORDER.flatMap((tier) => OPTION_ROWS[tier]);

/** The file's lines with each line that ends in \ joined to the one after it */
function wholeLines(text: string): string[] {
  const joined = text.replace(/\\\r?\n/g, "");
  return joined.split(/\r?\n/).map((line) => line.trim());
}

/** Where a line's keyword or an option's name ends: the first = or : */
function valueStart(text: string): number {
  return text.search(/[=:]/);
}

/** The statement the game matches a keyword to. A statement that shares another's handler counts as that one. */
function statementNamed(keyword: string): string | undefined {
  const typed = keyword.toLowerCase();
  const statement = CONFIG_STATEMENTS.find((candidate) => typed.length >= candidate.minLength && candidate.name.toLowerCase().startsWith(typed));
  return statement?.sameAs ?? statement?.name;
}

/** The row for a name as the game matches it: the whole name, the alias, or enough of the name's start to fit one option only */
function rowNamed(typed: string): OptionRow | undefined {
  const name = typed.toLowerCase();
  const exact = ROWS.find((row) => row.option.name.toLowerCase() === name);
  if (exact) return exact;
  // "male" is the alias that means the opposite of its option
  const byAlias = ROWS.find((row) => row.option.alias?.toLowerCase() === name && name !== "male");
  if (byAlias) return byAlias;
  if (name.length < MIN_NAME_LENGTH) return undefined;
  const starting = ROWS.filter((row) => row.option.name.toLowerCase().startsWith(name));
  return starting.length === 1 ? starting[0] : undefined;
}

/** The listed value a typed one stands for: itself, or its button's label */
function listedValue(values: OptionValue[], typed: string): string | undefined {
  const exact = values.find((value) => value.value === typed);
  if (exact) return exact.value;
  const lower = typed.toLowerCase();
  const sameWord = values.find((value) => value.value.toLowerCase() === lower || value.label?.toLowerCase() === lower);
  return sameWord?.value;
}

function booleanSetting(negated: boolean, value: string | null): boolean | null {
  if (value === null) return !negated;
  if (negated) return null;
  if (ON_WORDS.includes(value.toLowerCase())) return true;
  if (OFF_WORDS.includes(value.toLowerCase())) return false;
  return null;
}

function setSetting(control: SetControl, value: string): string[] | null {
  if (value === control.none) return [];
  // a set with nothing between its values is written one character to a value
  const typed = control.join === "" ? [...value] : value.split(control.join);
  const listed = typed.map((typedValue) => listedValue(control.values, typedValue));
  const known = listed.filter((listedOne) => listedOne !== undefined);
  return known.length === typed.length ? known : null;
}

function choiceSetting(control: ChoiceControl, value: string): string | null {
  return listedValue(control.values, value) ?? null;
}

/** What the row's control holds for an option written this way, or null when it has no way to hold it */
function settingFor(row: OptionRow, negated: boolean, value: string | null): OptionSetting | null {
  const control = row.control;
  if (control.kind === "boolean") return booleanSetting(negated, value);
  if (control.kind === "switch") return !negated && value === null ? true : null;
  if (control.kind === "none" || control.kind === "lines") return null;
  if (!value) return (negated ? control.negated : control.bare) ?? null;
  if (negated) return null;
  if (control.kind === "choice") return choiceSetting(control, value);
  if (control.kind === "set") return setSetting(control, value);
  if (control.kind === "text") return value;
  return null;
}

function optionEntry(written: string): ConfigEntry {
  const kept: ConfigEntry = { kind: "kept", line: `OPTIONS=${written}` };
  let rest = written;
  let negated = false;
  // the game takes !, no and no- in front of a name, any number of times
  for (let off = /^(!|no-?)/i.exec(rest); off; off = /^(!|no-?)/i.exec(rest)) {
    rest = rest.slice(off[0].length);
    negated = !negated;
  }
  const nameEnd = valueStart(rest);
  const name = nameEnd < 0 ? rest : rest.slice(0, nameEnd);
  const value = nameEnd < 0 ? null : rest.slice(nameEnd + 1).trim();
  const row = rowNamed(name.trim());
  if (!row) return kept;
  if (row.control.kind === "lines") {
    const typedLine = negated || !value ? null : row.control.read(value);
    return typedLine ? { kind: "typedLine", name: row.option.name, typedLine } : kept;
  }
  const setting = settingFor(row, negated, value);
  return setting === null ? kept : { kind: "setting", name: row.option.name, setting };
}

/** The game reads the options of one line from right to left */
function optionEntries(value: string): ConfigEntry[] {
  const written = value.split(",").map((option) => option.trim());
  const filled = written.filter((option) => option);
  return filled.reverse().map(optionEntry);
}

function lineEntries(line: string): ConfigEntry[] {
  const kept: ConfigEntry[] = [{ kind: "kept", line }];
  const keywordEnd = valueStart(line);
  if (keywordEnd < 0) return kept;
  const keyword = line.slice(0, keywordEnd).trim();
  const value = line.slice(keywordEnd + 1).trim();
  const statement = statementNamed(keyword);
  if (statement === "OPTIONS") return optionEntries(value);
  const row = ROWS.find((candidate) => candidate.statement !== undefined && candidate.statement === statement);
  if (!row) return kept;
  if (row.control.kind === "lines") {
    const typedLine = row.control.read(value);
    return typedLine ? [{ kind: "typedLine", name: row.option.name, typedLine }] : kept;
  }
  const setting = settingFor(row, false, value);
  return setting === null ? kept : [{ kind: "setting", name: row.option.name, setting }];
}

function configEntries(text: string): ConfigEntry[] {
  const entries: ConfigEntry[] = [];
  let inSection = false;
  for (const line of wholeLines(text)) {
    if (!line || line.startsWith("#")) continue;
    // lines under [name] count only when a CHOOSE line picks that name, and [] ends the last section
    if (line.startsWith("[")) inSection = !/^\[\s*\]/.test(line);
    const sectionLine = inSection || line.startsWith("[");
    if (sectionLine) entries.push({ kind: "kept", line });
    else entries.push(...lineEntries(line));
  }
  return entries;
}

/** The settings a config file makes on the Options page. A later line for an option replaces an earlier one. */
export function settingsFrom(text: string): OptionSettings {
  const settings: OptionSettings = {};
  for (const entry of configEntries(text)) {
    if (entry.kind === "setting") settings[entry.name] = entry.setting;
    if (entry.kind !== "typedLine") continue;
    const typedSoFar = (settings[entry.name] as TypedLine[] | undefined) ?? [];
    settings[entry.name] = [...typedSoFar, entry.typedLine];
  }
  return settings;
}

/** The lines of a config file the Options page has no control for */
export function keptLinesFrom(text: string): string[] {
  return configEntries(text).flatMap((entry) => (entry.kind === "kept" ? [entry.line] : []));
}
