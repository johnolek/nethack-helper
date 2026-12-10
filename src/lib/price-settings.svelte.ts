import { loadSaved, saveValue } from "./saved";
import { charismaBand } from "./shop-prices";

const KEY = "nethack-helper.calc.v1";

export interface PriceSettings {
  cha: number;
  sucker: boolean;
}

/** What the price calculators assume about you. Shared by every calculator on the site. */
export const priceSettings: PriceSettings = $state(loadSaved<PriceSettings | null>(KEY, null) ?? { cha: 11, sucker: false });

export function setPriceSettings(settings: PriceSettings): void {
  priceSettings.cha = settings.cha;
  priceSettings.sucker = settings.sucker;
  saveValue(KEY, settings);
}

/** The settings as the price formulas take them */
export function priceTerms(): PriceSettings {
  return { cha: charismaBand(priceSettings.cha), sucker: !!priceSettings.sucker };
}
