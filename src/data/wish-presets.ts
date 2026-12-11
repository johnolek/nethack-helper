// Wishes players often make, from the NetHackWiki Wish page and the Monk FAQ at steelypips.org
import type { Buc } from "../lib/wish";

export interface WishPreset {
  /** The object's id */
  itemId: string;
  quantity: number;
  buc: Buc;
  enchantment: number | null;
  proofed: boolean;
  greased: boolean;
  /** What the item gives */
  gives: string;
}

export interface WishPresetGroup {
  /** A role's name, or "Any role" */
  title: string;
  presets: WishPreset[];
}

function armor(itemId: string, gives: string): WishPreset {
  return { itemId, quantity: 1, buc: "blessed", enchantment: 2, proofed: true, greased: true, gives };
}

function single(itemId: string, buc: Buc, gives: string): WishPreset {
  return { itemId, quantity: 1, buc, enchantment: null, proofed: false, greased: false, gives };
}

export const WISH_PRESET_GROUPS: WishPresetGroup[] = [
  {
    title: "Any role",
    presets: [
      armor("GRAY_DRAGON_SCALE_MAIL", "Magic resistance."),
      armor("SILVER_DRAGON_SCALE_MAIL", "Reflection."),
      armor("SPEED_BOOTS", "Very fast speed."),
      armor("GAUNTLETS_OF_POWER", "Strength 25."),
      armor("HELM_OF_BRILLIANCE", "Raises Intelligence and Wisdom by its enchantment."),
      single("AMULET_OF_LIFE_SAVING", "blessed", "Saves you from one death."),
      single("BAG_OF_HOLDING", "blessed", "Holds items at a fraction of their weight."),
      single("MAGIC_MARKER", "blessed", "Writes scrolls and spellbooks."),
      { itemId: "SCR_CHARGING", quantity: 2, buc: "blessed", enchantment: null, proofed: false, greased: false, gives: "Recharges a wand of wishing once." },
    ],
  },
  {
    title: "Monk",
    presets: [armor("CLOAK_OF_MAGIC_RESISTANCE", "Magic resistance without body armor.")],
  },
  {
    title: "Wizard",
    presets: [armor("SILVER_DRAGON_SCALE_MAIL", "Reflection. A Wizard starts with a cloak of magic resistance.")],
  },
];
