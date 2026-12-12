import { generatedAs, hasFlag, MONSTERS, resistanceName, RIDER_IDS, type Monster } from "./monsters";
import { capitalize } from "./text";

export function leavesCorpse(monster: Monster): boolean {
  return !generatedAs(monster, "nocorpse");
}

/** How many turns eating the whole corpse takes: eatcorpse() in src/eat.c */
export function corpseEatingTurns(monster: Monster): number {
  return 3 + Math.floor(monster.weight / 64);
}

const PETRIFYING_IDS = ["COCKATRICE", "CHICKATRICE", "MEDUSA"];

export function hasDeadlyCorpse(monster: Monster): boolean {
  return PETRIFYING_IDS.includes(monster.id) || monster.id === "GREEN_SLIME" || RIDER_IDS.includes(monster.id);
}

const TELEPATHIC_IDS = ["FLOATING_EYE", "MIND_FLAYER", "MASTER_MIND_FLAYER"];

/** Something eating the corpse can give you */
export interface CorpseGift {
  key: string;
  name: string;
  shortName: string;
  /** Lasts a few turns */
  temporary: boolean;
}

/** The candidates corpse_intrinsic() in src/eat.c picks one from */
export function corpseGifts(monster: Monster): CorpseGift[] {
  const gifts: CorpseGift[] = monster.conveys.map((resistance) => ({
    key: resistance,
    name: `${resistanceName(resistance)} resistance`,
    shortName: `${resistanceName(resistance)} res`,
    temporary: resistance === "acid" || resistance === "stone",
  }));
  if (hasFlag(monster, "tport")) gifts.push({ key: "tport", name: "teleportitis", shortName: "teleportitis", temporary: false });
  if (hasFlag(monster, "tport_cntrl")) gifts.push({ key: "tport_cntrl", name: "teleport control", shortName: "teleport control", temporary: false });
  if (TELEPATHIC_IDS.includes(monster.id)) gifts.push({ key: "telepathy", name: "telepathy", shortName: "telepathy", temporary: false });
  if (hasFlag(monster, "giant")) gifts.push({ key: "str", name: "Strength", shortName: "Strength", temporary: false });
  return gifts;
}

// should_givit() in src/eat.c gives the picked one when the monster's level beats rn2(this)
const GIFT_ROLL: Record<string, number> = { tport: 10, tport_cntrl: 12, telepathy: 1 };
const DEFAULT_GIFT_ROLL = 15;

/** The percent chance that eating one corpse gives you the gift */
export function giftChance(monster: Monster, gift: CorpseGift): number {
  const giftCount = corpseGifts(monster).length;
  if (gift.key === "str") return giftCount === 1 ? 50 : 100 / giftCount;
  let chance = Math.min(1, monster.level / (GIFT_ROLL[gift.key] ?? DEFAULT_GIFT_ROLL));
  // a killer bee or scorpion gives poison resistance outright one time in four
  if (gift.key === "poison" && (monster.id === "KILLER_BEE" || monster.id === "SCORPION")) chance = 0.25 + 0.75 * chance;
  return (100 * chance) / giftCount;
}

/** The gifts that last and can happen, with their chances */
export function lastingGifts(monster: Monster): { gift: CorpseGift; chance: number }[] {
  if (!leavesCorpse(monster) || hasDeadlyCorpse(monster)) return [];
  return corpseGifts(monster)
    .filter((gift) => !gift.temporary)
    .map((gift) => ({ gift, chance: giftChance(monster, gift) }))
    .filter(({ chance }) => chance > 0);
}

const PET_IDS = ["LITTLE_DOG", "DOG", "LARGE_DOG", "KITTEN", "HOUSECAT", "LARGE_CAT"];
const PLAYABLE_RACE_FLAGS = ["human", "elf", "dwarf", "gnome", "orc"];

const SPECIAL_CORPSES: Record<string, string> = {
  LIZARD: "never rots, cures stoning, shortens stun and confusion",
  LICHEN: "never rots",
  ACID_BLOB: "never rots",
  WRAITH: "gives an experience level",
  NURSE: "heals you fully",
  STALKER: "makes you invisible, then stunned",
  NEWT: "sometimes restores energy",
  BAT: "stuns you",
  GIANT_BAT: "stuns you",
  QUANTUM_MECHANIC: "gives intrinsic speed, or takes it away if you have it",
  CHAMELEON: "polymorphs you",
  DOPPELGANGER: "polymorphs you",
  DISENCHANTER: "removes one of your intrinsics",
  DISPLACER_BEAST: "gives displacement for a while",
  MIND_FLAYER: "may raise Intelligence",
  MASTER_MIND_FLAYER: "may raise Intelligence",
  SMALL_MIMIC: "makes you mimic an object for a while",
  LARGE_MIMIC: "makes you mimic an object for a while",
  GIANT_MIMIC: "makes you mimic an object for a while",
};

function sideEffects(monster: Monster): string[] {
  const effects: string[] = [];
  if (PET_IDS.includes(monster.id)) effects.push("aggravates monsters for good unless you are an orc or Caveman");
  if (PLAYABLE_RACE_FLAGS.some((race) => hasFlag(monster, race))) effects.push("counts as cannibalism if it is your own race");
  return effects;
}

function giftEffects(gifts: CorpseGift[]): string[] {
  if (!gifts.length) return [];
  return [`can give ${gifts.map((gift) => gift.name + (gift.temporary ? " (for a few turns)" : "")).join(", ")}`];
}

function specialEffects(monster: Monster): string[] {
  const effects: string[] = [];
  if (SPECIAL_CORPSES[monster.id]) effects.push(SPECIAL_CORPSES[monster.id]);
  const hallucinogenic = monster.attacks.some((attack) => attack.effect === "stun" || attack.effect === "halu") || monster.id === "VIOLET_FUNGUS";
  if (hallucinogenic) effects.push("causes hallucination");
  return effects;
}

export function corpseSentences(effects: string[]): string {
  return effects.map((effect) => `${capitalize(effect)}.`).join(" ");
}

/** What eating the corpse does, one sentence for each effect */
export function corpseText(monster: Monster): string {
  if (!leavesCorpse(monster)) return "Leaves no corpse.";
  if (PETRIFYING_IDS.includes(monster.id)) return "Eating it, or touching it bare-handed, turns you to stone.";
  if (monster.id === "GREEN_SLIME") return "Eating it turns you into green slime.";
  if (RIDER_IDS.includes(monster.id)) return "Eating it kills you.";
  const effects: string[] = [];
  if (hasFlag(monster, "were")) effects.push("gives you lycanthropy");
  effects.push(...sideEffects(monster));
  if (hasFlag(monster, "pois")) effects.push("poisonous unless you resist poison");
  if (hasFlag(monster, "acid")) effects.push("acidic, small damage, cures stoning");
  effects.push(...giftEffects(corpseGifts(monster)));
  effects.push(...specialEffects(monster));
  if (!effects.length) effects.push("no effect when eaten fresh");
  return corpseSentences(effects);
}

/** The effects of eating it that a monster card has no badge for */
export function unbadgedCorpseEffects(monster: Monster): string[] {
  const badgedGifts = lastingGifts(monster).map(({ gift }) => gift.key);
  const otherGifts = corpseGifts(monster).filter((gift) => !badgedGifts.includes(gift.key));
  return [...sideEffects(monster), ...giftEffects(otherGifts), ...specialEffects(monster)];
}

/** The name of everything some corpse can give for good, in the order the monsters come */
export function lastingGiftNames(): string[] {
  const names = MONSTERS.flatMap((monster) => lastingGifts(monster).map(({ gift }) => gift.name));
  return [...new Set(names)];
}

export function givesForGood(monster: Monster, giftName: string): boolean {
  return lastingGifts(monster).some(({ gift }) => gift.name === giftName);
}
