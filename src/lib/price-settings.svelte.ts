import { loadSaved, saveValue } from "./saved";
import { charismaBand, type PriceTerms } from "./shop-prices";

const KEY = "nethack-helper.calc.v1";

/** What the price calculators assume about you */
export const priceSettings: PriceTerms = $state(loadSaved<PriceTerms | null>(KEY, null) ?? { cha: 11, sucker: false });

export function setPriceSettings(settings: PriceTerms): void {
  priceSettings.cha = settings.cha;
  priceSettings.sucker = settings.sucker;
  saveValue(KEY, settings);
}

/** The settings as the price formulas take them */
export function priceTerms(): PriceTerms {
  return { cha: charismaBand(priceSettings.cha), sucker: !!priceSettings.sucker };
}
