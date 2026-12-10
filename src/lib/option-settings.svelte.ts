import { loadSaved, saveValue } from "./saved";
import type { OptionSetting, OptionSettings } from "./options";

const KEY = "nethack-helper.options.v1";

/** What the reader has set on the Options page. It outlives a visit to another page and a reload. */
export const optionSettings: OptionSettings = $state(loadSaved<OptionSettings>(KEY, {}));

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
}
