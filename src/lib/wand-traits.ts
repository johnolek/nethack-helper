import { WAND_ENGRAVE } from "../data/item-notes";
import type { Item } from "./objects";

export type WandIcon =
  | "arrow-big-right-lines"
  | "arrow-narrow-right"
  | "focus-2"
  | "arrow-bounce"
  | "shield"
  | "box"
  | "backpack-off"
  | "writing-sign"
  | "wand"
  | "ghost-2";

/** A fact about a wand shown as a small label with an icon */
export interface WandBadge {
  label: string;
  icon: WandIcon;
  color: string;
  tip: string;
  outlined?: boolean;
}

interface WandTraits {
  /** The resistance that stops it, and what that leaves */
  blockedBy?: { resistance: string; tip: string };
  /** What it does to objects lying on the squares it crosses */
  hitsItems?: string;
  /** What it destroys in the pack of whoever it hits */
  destroysItems?: string;
  /** When a monster carrying one zaps it */
  monstersZap?: string;
}

const AT_YOU = "A monster carrying one zaps it at you.";
const MAGIC_RESISTANCE = "magic res.";

// Keyed by the wand's name in data/generated/objects.json
const WAND_TRAITS: Record<string, WandTraits> = {
  "create monster": { monstersZap: "A monster carrying one zaps it when it wants to get away from you." },
  striking: {
    blockedBy: { resistance: MAGIC_RESISTANCE, tip: "Magic resistance stops it. That goes for monsters and for you." },
    hitsItems: "Breaks boulders, statues and fragile items lying in its path.",
    monstersZap: AT_YOU,
  },
  "make invisible": { monstersZap: "A monster carrying one zaps itself with it." },
  "speed monster": { monstersZap: "A monster carrying one zaps itself with it." },
  "undead turning": {
    hitsItems: "Revives corpses lying in its path.",
    monstersZap: "A monster carrying one zaps it at you while you carry a corpse.",
  },
  polymorph: {
    blockedBy: { resistance: MAGIC_RESISTANCE, tip: "Magic resistance protects a monster from it." },
    hitsItems: "Turns items lying in its path into other items of the same class.",
    monstersZap: "A monster carrying one zaps itself with it.",
  },
  cancellation: { hitsItems: "Cancels items lying in its path." },
  teleportation: {
    hitsItems: "Teleports items lying in its path elsewhere on the level.",
    monstersZap: "A monster carrying one zaps it at you, or at itself to get away.",
  },
  opening: { hitsItems: "Unlocks boxes lying in its path." },
  locking: { hitsItems: "Locks boxes lying in its path." },
  probing: { hitsItems: "Shows what is inside boxes lying in its path." },
  digging: { monstersZap: "A monster carrying one digs down with it to get away from you." },
  "magic missile": {
    blockedBy: { resistance: MAGIC_RESISTANCE, tip: "Magic resistance stops it. That goes for monsters and for you." },
    monstersZap: AT_YOU,
  },
  fire: {
    blockedBy: { resistance: "fire res.", tip: "Fire resistance stops the damage." },
    destroysItems: "Can burn the scrolls and spellbooks and boil the potions of whoever it hits. Fire resistance saves the scrolls and spellbooks.",
    monstersZap: AT_YOU,
  },
  cold: {
    blockedBy: { resistance: "cold res.", tip: "Cold resistance stops the damage." },
    destroysItems: "Can freeze and shatter the potions of whoever it hits. Cold resistance does not save them.",
    monstersZap: AT_YOU,
  },
  sleep: {
    blockedBy: { resistance: "sleep res.", tip: "Sleep resistance stops it." },
    monstersZap: AT_YOU,
  },
  death: {
    blockedBy: { resistance: MAGIC_RESISTANCE, tip: "Magic resistance stops it. Nonliving monsters and demons are not affected." },
    monstersZap: AT_YOU,
  },
  lightning: {
    blockedBy: { resistance: "shock res.", tip: "Shock resistance stops the damage. The flash still blinds." },
    destroysItems: "Can destroy the rings and wands of whoever it hits. Shock resistance saves the wands only.",
    monstersZap: AT_YOU,
  },
};

interface ZapIdentifying {
  identifies: "always" | "seen" | "never";
  tip: string;
}

const IDENTIFIED_BY_ZAP = "Automatically identifies itself when zapped.";
const NEVER_IDENTIFIED_BY_ZAP = "Never identifies itself when zapped.";

// Keyed by the wand's name. A wand not listed is always identified by a zap.
const ZAP_IDENTIFYING: Record<string, ZapIdentifying> = {
  wishing: { identifies: "always", tip: "Automatically identifies itself when zapped. With Luck below 0 the zap can fail." },
  probing: { identifies: "seen", tip: "Identifies itself when the beam hits a monster." },
  "create monster": { identifies: "seen", tip: "Identifies itself if you see it create a monster." },
  striking: { identifies: "seen", tip: "Identifies itself if you see it hit something." },
  "slow monster": { identifies: "seen", tip: "Identifies itself if you see it slow a monster." },
  "speed monster": { identifies: "seen", tip: "Identifies itself if you see the monster speed up." },
  "undead turning": { identifies: "seen", tip: "Identifies itself if you see it revive a corpse." },
  polymorph: { identifies: "seen", tip: "Identifies itself if you see it change a monster." },
  teleportation: { identifies: "seen", tip: "Identifies itself if you can still see the monster after it teleports." },
  "make invisible": { identifies: "seen", tip: "Identifies itself if you can see invisible and it hits a monster." },
  opening: { identifies: "seen", tip: "Identifies itself if you see it unlock something." },
  locking: { identifies: "seen", tip: "Identifies itself if you see it lock something." },
  cancellation: { identifies: "never", tip: NEVER_IDENTIFIED_BY_ZAP },
  nothing: { identifies: "never", tip: NEVER_IDENTIFIED_BY_ZAP },
  stasis: { identifies: "never", tip: NEVER_IDENTIFIED_BY_ZAP },
};

const ZAP_LABELS: Record<ZapIdentifying["identifies"], string> = {
  always: "zapping identifies it",
  seen: "a successful zap identifies it",
  never: "zapping does not identify it",
};

function zapBadge(item: Item): WandBadge {
  const zap = ZAP_IDENTIFYING[item.name] ?? { identifies: "always", tip: IDENTIFIED_BY_ZAP };
  const identified = zap.identifies !== "never";
  return { label: ZAP_LABELS[zap.identifies], icon: "wand", color: identified ? "green" : "gray", tip: zap.tip, outlined: !identified };
}

/** dobuzz() in src/zap.c bounces every ray. Digging goes through zap_dig() in src/dig.c, which has no bounce. */
function bounces(item: Item): boolean {
  return item.direction === "ray" && item.name !== "digging";
}

/** init_objects() in src/o_init.c picks the wand of nothing's aim anew each game */
function aimVaries(item: Item): boolean {
  return item.name === "nothing";
}

function aimBadge(item: Item): WandBadge {
  const outlined = { color: "gray", outlined: true };
  if (aimVaries(item)) return { label: "beam or no direction", icon: "arrow-narrow-right", tip: "Each game picks one. It asks a direction in 50% of games.", ...outlined };
  if (item.direction === "nodir") return { label: "no direction", icon: "focus-2", tip: "Works as soon as you zap it.", ...outlined };
  if (item.name === "digging") return { label: "ray", icon: "arrow-big-right-lines", tip: "Asks a direction. Digs 8 to 25 squares.", ...outlined };
  if (item.direction === "ray")
    return { label: "ray", icon: "arrow-big-right-lines", tip: "Asks a direction. Travels 7 to 13 squares. Each monster it hits takes 2 squares off.", ...outlined };
  return { label: "beam", icon: "arrow-narrow-right", tip: "Asks a direction. Reaches 6 to 13 squares. Each monster it hits takes 3 squares off.", ...outlined };
}

/** The wand's badges: how it is aimed first, then what sets it apart */
export function wandBadges(item: Item): WandBadge[] {
  const traits = WAND_TRAITS[item.name] ?? {};
  const badges = [aimBadge(item)];
  if (bounces(item))
    badges.push({ label: "bounces", icon: "arrow-bounce", color: "yellow", tip: "Bounces off walls and can come back through your square. Reflection turns it back the way it came." });
  if (traits.blockedBy) badges.push({ label: `${traits.blockedBy.resistance} stops it`, icon: "shield", color: "cyan", tip: traits.blockedBy.tip });
  if (traits.hitsItems) badges.push({ label: "hits floor items", icon: "box", color: "gray", tip: traits.hitsItems });
  if (traits.destroysItems) badges.push({ label: "destroys carried items", icon: "backpack-off", color: "red", tip: traits.destroysItems });
  if (WAND_ENGRAVE.byName[item.name]?.auto) badges.push({ label: "engraving identifies it", icon: "writing-sign", color: "green", tip: "The game identifies it when you engrave with it." });
  badges.push(zapBadge(item));
  if (traits.monstersZap) badges.push({ label: "monsters zap it", icon: "ghost-2", color: "magenta", tip: traits.monstersZap });
  return badges;
}

const AIMED_CHARGES = "4 to 8";
const UNAIMED_CHARGES = "11 to 15";

/**
 * The charges mksobj() in src/mkobj.c rolls for a new wand, as "4 to 8".
 * A wand whose aim varies has two ranges: the one for a game where it asks a direction, then the other.
 */
export function startingChargeRanges(item: Item): string[] {
  if (item.name === "wishing") return ["1"];
  if (item.name === "stasis") return ["3 to 6"];
  if (aimVaries(item)) return [AIMED_CHARGES, UNAIMED_CHARGES];
  return item.direction === "nodir" ? [UNAIMED_CHARGES] : [AIMED_CHARGES];
}

/** The charges a new wand holds, as a sentence */
export function startingChargesFact(item: Item): string {
  if (item.name === "wishing") return "Generated with 1 charge.";
  const [charges, unaimedCharges] = startingChargeRanges(item);
  if (unaimedCharges) return `Generated with ${charges} charges in a game where it asks a direction, ${unaimedCharges} where it does not.`;
  return `Generated with ${charges} charges.`;
}

/** The charges each kind of scroll of charging leaves the wand with */
export interface WandRecharge {
  cursed: string;
  uncursed: string;
  blessed: string;
  facts: string[];
}

/** recharge() in src/read.c */
export function wandRecharge(item: Item): WandRecharge {
  const drained = "A cursed scroll of charging does not drain a blessed wand.";
  if (item.name === "wishing") return { cursed: "0", uncursed: "1", blessed: "1", facts: ["A wand that has charges gains 1.", "Charged a second time, it explodes.", drained] };
  const facts = ["A wand already holding that many gains 1 charge.", drained];
  if (aimVaries(item)) return { cursed: "0", uncursed: "1–8 or 1–15", blessed: "4–8 or 11–15", facts: ["The second range is for a game where it does not ask a direction.", ...facts] };
  if (item.direction === "nodir") return { cursed: "0", uncursed: "1–15", blessed: "11–15", facts };
  return { cursed: "0", uncursed: "1–8", blessed: "4–8", facts };
}

// The sides of the dice a wand does when it explodes while engraving. wand_explode() in src/read.c
const EXPLOSION_DIE: Record<string, number> = {
  wishing: 12,
  cancellation: 10,
  death: 10,
  polymorph: 10,
  "undead turning": 10,
  cold: 8,
  fire: 8,
  lightning: 8,
  "magic missile": 8,
  nothing: 4,
};

export function cursedWandFact(item: Item): string {
  const die = EXPLOSION_DIE[item.name] ?? 6;
  const engraving = die === 6 ? "Engraving with it runs the same risk." : `Engraving with it runs the same risk, with 1d${die} in place of each 1d6.`;
  return `Explodes and is gone on 1% of zaps. You take 1d6 for each charge it had, plus 1d6. ${engraving}`;
}
