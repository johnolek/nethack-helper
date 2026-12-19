import { loadSaved, saveValue } from "./saved";
import type { OptionSetting, OptionSettings } from "./options";
import { keptLinesFrom, settingsFrom } from "./read-config";

const KEY = "nethack-helper.options.v1";
const KEPT_LINES_KEY = "nethack-helper.kept-config-lines.v1";
const IMPORTED_KEY = "nethack-helper.imported-options.v1";

/** What the reader has set on the Options page. It outlives a visit to another page and a reload. */
export const optionSettings: OptionSettings = $state(loadSaved<OptionSettings>(KEY, {}));

/** Lines of an imported config file that no control on the page sets. They go back out as they came in. */
export const keptLines: string[] = $state(loadSaved<string[]>(KEPT_LINES_KEY, []));

/** What the last imported config file set, by option name. Nothing done on the page changes it but Clear and the next import. */
export const importedSettings: OptionSettings = $state(loadSaved<OptionSettings>(IMPORTED_KEY, {}));

function rememberImported(settings: OptionSettings): void {
  for (const name of Object.keys(importedSettings)) delete importedSettings[name];
  Object.assign(importedSettings, settings);
  saveValue(IMPORTED_KEY, importedSettings);
}

function keepLines(lines: string[]): void {
  keptLines.splice(0, keptLines.length, ...lines);
  saveValue(KEPT_LINES_KEY, keptLines);
}

export function setOption(name: string, setting: OptionSetting): void {
  optionSettings[name] = setting;
  saveValue(KEY, optionSettings);
}

export function unsetOption(name: string): void {
  delete optionSettings[name];
  saveValue(KEY, optionSettings);
}

export function unsetEveryOption(): void {
  for (const name of Object.keys(optionSettings)) delete optionSettings[name];
  saveValue(KEY, optionSettings);
  keepLines([]);
  rememberImported({});
}

export function restoreImported(name: string): void {
  setOption(name, importedSettings[name]);
}

/** Replaces everything set on the page with what a config file says */
export function importConfig(text: string): void {
  const settings = settingsFrom(text);
  unsetEveryOption();
  Object.assign(optionSettings, settings);
  saveValue(KEY, optionSettings);
  keepLines(keptLinesFrom(text));
  rememberImported(settings);
}
