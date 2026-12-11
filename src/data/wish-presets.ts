// Wishes players often make, from the NetHackWiki Wish page and the Monk FAQ at steelypips.org
import { artifactByName } from "../lib/artifacts";
import type { Buc } from "../lib/wish";

export interface WishPreset {
  /** The object's id. For an artifact, the object it is made from. */
  itemId: string;
  artifactName?: string;
  quantity: number;
  buc: Buc;
  enchantment: number | null;
  proofed: boolean;
  greased: boolean;
  /** What the item gives */
  gives: string;
}

export interface WishPresetGroup {
  /** A role's name, the alignment of its artifacts, or "Any role" */
  title: string;
  presets: WishPreset[];
}

function armor(itemId: string, gives: string): WishPreset {
  return { itemId, quantity: 1, buc: "blessed", enchantment: 2, proofed: true, greased: true, gives };
}

function single(itemId: string, buc: Buc, gives: string): WishPreset {
  return { itemId, quantity: 1, buc, enchantment: null, proofed: false, greased: false, gives };
}

function artifact(artifactName: string, enchantment: number | null, proofed: boolean, gives: string): WishPreset {
  const itemId = artifactByName(artifactName)!.baseItemId;
  return { itemId, artifactName, quantity: 1, buc: "blessed", enchantment, proofed, greased: false, gives };
}

export const WISH_PRESET_GROUPS: WishPresetGroup[] = [
  {
    title: "Any role",
    presets: [
      armor("GRAY_DRAGON_SCALE_MAIL", "Magic resistance."),
      armor("SILVER_DRAGON_SCALE_MAIL", "Reflection."),
      armor("SPEED_BOOTS", "Very fast while worn."),
      armor("GAUNTLETS_OF_POWER", "Strength 25."),
      armor("HELM_OF_BRILLIANCE", "Raises Intelligence and Wisdom by its enchantment."),
      single("AMULET_OF_LIFE_SAVING", "blessed", "Saves you from one death."),
      single("BAG_OF_HOLDING", "blessed", "Holds items at a quarter of their weight."),
      single("MAGIC_MARKER", "blessed", "Writes scrolls and spellbooks."),
      { itemId: "SCR_CHARGING", quantity: 2, buc: "blessed", enchantment: null, proofed: false, greased: false, gives: "Recharges a wand of wishing once." },
    ],
  },
  {
    title: "Lawful",
    presets: [artifact("Grayswandir", 2, false, "A silver saber that deals double damage and gives hallucination resistance while wielded.")],
  },
  {
    title: "Neutral",
    presets: [
      artifact("Magicbane", 2, true, "Magic resistance while wielded."),
      artifact("The Eye of the Aethiopica", null, false, "Energy regeneration and half spell damage while carried and magic resistance while worn."),
    ],
  },
  {
    title: "Monk",
    presets: [
      armor("CLOAK_OF_MAGIC_RESISTANCE", "Magic resistance without body armor."),
      artifact("The Orb of Fate", null, false, "Neutral. Half physical damage, half spell damage and warning while carried."),
      artifact("The Master Key of Thievery", null, false, "Chaotic. Half physical damage, teleport control and warning while carried."),
    ],
  },
  {
    title: "Wizard",
    presets: [armor("SILVER_DRAGON_SCALE_MAIL", "Reflection. A Wizard starts with a cloak of magic resistance.")],
  },
];
