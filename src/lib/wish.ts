import { artifactRole, hasArtifactFlag, type Artifact } from "./artifacts";
import { fullName, type Item } from "./objects";
import { capitalize, percentOf } from "./text";
import { startingChargeRanges } from "./wand-traits";

export type Buc = "blessed" | "uncursed" | "cursed";

export interface Wish {
  /** The item wished for, or the item the artifact is made from */
  item: Item;
  artifact: Artifact | null;
  /** How many artifacts the game has made so far, not counting the one wished for */
  artifactsExisting: number;
  quantity: number;
  buc: Buc | null;
  /** 0 or more, or null to leave the number out */
  enchantment: number | null;
  proofed: boolean;
  greased: boolean;
  poisoned: boolean;
}

export type WishOutcome = "granted" | "capped" | "rolled" | "ignored" | "replaced";

export interface WishNote {
  /** The words of the wish the note is about */
  part: string;
  outcome: WishOutcome;
  text: string;
}

const LUCK_NOTE = "Given when Luck is 0 or more.";
const ENCHANTMENT_DIE = 5;
const QUANTITY_DIE = 6;
const MOST_CANDLES = 7;
const MOST_MISSILES = 20;

// The switch on d.typ in readobjnam() of src/objnam.c
const GIVEN_INSTEAD: Record<string, string> = {
  AMULET_OF_YENDOR: "a cheap plastic imitation of the Amulet of Yendor",
  CANDELABRUM_OF_INVOCATION: "a tallow candle or a wax candle",
  BELL_OF_OPENING: "a bell",
  SPE_BOOK_OF_THE_DEAD: "a spellbook of blank paper",
  MAGIC_LAMP: "an oil lamp",
};

// mksobj_init() in src/mkobj.c
const TOOL_CHARGES: Record<string, string> = {
  EXPENSIVE_CAMERA: "30 to 99",
  TINNING_KIT: "30 to 99",
  MAGIC_MARKER: "30 to 99",
  CAN_OF_GREASE: "5 to 25",
  CRYSTAL_BALL: "3 to 7",
  HORN_OF_PLENTY: "3 to 20",
  BAG_OF_TRICKS: "3 to 20",
  MAGIC_FLUTE: "4 to 8",
  MAGIC_HARP: "4 to 8",
  FROST_HORN: "4 to 8",
  FIRE_HORN: "4 to 8",
  DRUM_OF_EARTHQUAKE: "4 to 8",
};

const ORGANIC_MATERIALS = ["wax", "veggy", "flesh", "paper", "cloth", "leather", "wood"];
const POISONABLE_SKILLS = ["bow", "crossbow", "dart", "shuriken"];
const MISSILE_SKILLS = ["bow", "crossbow", "dart", "shuriken", "boomerang"];

function isCandle(item: Item): boolean {
  return item.id === "TALLOW_CANDLE" || item.id === "WAX_CANDLE";
}

function isGlob(item: Item): boolean {
  return item.id.startsWith("GLOB_OF_");
}

/** A count in the wish can change how many the game gives. A glob's count changes its weight. */
export function takesQuantity(item: Item): boolean {
  return !!item.stacks && !isGlob(item);
}

/** The number in the wish is an enchantment */
export function takesEnchantment(item: Item): boolean {
  if (item.class === "weapon" || item.class === "armor") return true;
  if (item.class === "ring") return !!item.charged;
  return !!item.weaponTool;
}

export function hasCharges(item: Item): boolean {
  if (item.class === "wand") return true;
  return item.class === "tool" && !!item.charged;
}

/** erosion_matters() in src/objnam.c */
export function erosionMatters(item: Item): boolean {
  if (item.class === "weapon" || item.class === "armor") return true;
  if (item.class === "ball" || item.class === "chain") return true;
  return !!item.weaponTool;
}

function isFlammable(item: Item): boolean {
  if (item.power === "fire resistance") return false;
  return ORGANIC_MATERIALS.includes(item.material ?? "") || item.material === "plastic";
}

function isRottable(item: Item): boolean {
  return ORGANIC_MATERIALS.includes(item.material ?? "") || item.material === "dragon hide";
}

function isCorrodeable(item: Item): boolean {
  return item.material === "iron" || item.material === "copper";
}

function isCrackable(item: Item): boolean {
  return item.material === "glass" && item.class === "armor";
}

/** The word the game prints on the item once it is protected from erosion, or null when the game ignores the request */
export function proofWord(item: Item): string | null {
  if (!erosionMatters(item)) return null;
  if (item.id === "CRYSKNIFE") return "fixed";
  if (item.material === "iron") return "rustproof";
  if (isCorrodeable(item)) return "corrodeproof";
  if (isFlammable(item)) return "fireproof";
  if (isCrackable(item)) return "tempered";
  if (isRottable(item)) return "rotproof";
  return null;
}

// The generated data drops the sign of a skill. A weapon that stacks and uses a launcher's skill is its ammunition.
function hasMissileSkill(item: Item, skills: string[]): boolean {
  return item.class === "weapon" && !!item.stacks && skills.includes(item.skill ?? "");
}

/** is_poisonable() in include/obj.h */
export function isPoisonable(item: Item): boolean {
  return hasMissileSkill(item, POISONABLE_SKILLS);
}

function mostAlwaysGiven(item: Item): number {
  if (isCandle(item)) return MOST_CANDLES;
  if (item.id === "ROCK" || item.id === "FLINT") return MOST_MISSILES;
  if (hasMissileSkill(item, MISSILE_SKILLS)) return MOST_MISSILES;
  return 0;
}

function quantityInText(wish: Wish): boolean {
  return wish.quantity > 1 && takesQuantity(wish.item);
}

function enchantmentInText(wish: Wish): boolean {
  return wish.enchantment !== null && takesEnchantment(wish.item);
}

function proofWordInText(wish: Wish): string | null {
  return wish.proofed ? proofWord(wish.item) : null;
}

function poisonedInText(wish: Wish): boolean {
  return wish.poisoned && isPoisonable(wish.item);
}

/**
 * The text to type at the wish prompt, with its words in the order the game prints them.
 * The name stays singular: readobjnam_preparse() takes the count from the number.
 */
export function wishText(wish: Wish): string {
  const words: string[] = [];
  if (quantityInText(wish)) words.push(String(wish.quantity));
  if (wish.buc) words.push(wish.buc);
  if (wish.greased) words.push("greased");
  if (poisonedInText(wish)) words.push("poisoned");
  const proof = proofWordInText(wish);
  if (proof) words.push(proof);
  if (enchantmentInText(wish)) words.push(`+${wish.enchantment}`);
  words.push(wish.artifact ? typedName(wish.artifact) : fullName(wish.item));
  return words.join(" ");
}

// readobjnam_preparse() in src/objnam.c drops "the" wherever it comes among the words before the name
function typedName(artifact: Artifact): string {
  return artifact.name.replace(/^The /, "");
}

function nameInSentence(artifact: Artifact): string {
  return artifact.name.replace(/^The /, "the ");
}

function itemNote(item: Item): WishNote | null {
  const name = fullName(item);
  const givenInstead = GIVEN_INSTEAD[item.id];
  if (givenInstead) return { part: name, outcome: "replaced", text: `The game gives ${givenInstead} instead.` };
  return null;
}


function quantityNote(wish: Wish): WishNote | null {
  const quantity = wish.quantity;
  if (quantity <= 1) return null;
  const part = String(quantity);
  const name = fullName(wish.item);
  if (!takesQuantity(wish.item)) {
    return { part, outcome: "ignored", text: `${capitalize(name)} does not stack. The number is left out.` };
  }
  const usualCount = "you get the number the item is randomly generated with.";
  const most = mostAlwaysGiven(wish.item);
  if (most && quantity <= most) return { part, outcome: "granted", text: `Up to ${most} are given every time.` };
  if (most) return { part, outcome: "capped", text: `A count above ${most} is never given. ${capitalize(usualCount)}` };
  if (quantity >= QUANTITY_DIE) {
    return {
      part,
      outcome: "capped",
      text: `The count has to be under a roll of 1 to ${QUANTITY_DIE}. ${quantity} never is. ${capitalize(usualCount)}`,
    };
  }
  const chances = QUANTITY_DIE - quantity;
  return {
    part,
    outcome: "rolled",
    text: `The game rolls 1 to ${QUANTITY_DIE} and gives ${quantity} when the roll is higher. That happens ${percentOf(chances, QUANTITY_DIE)} of the time. Otherwise ${usualCount}`,
  };
}

/** Out of 1, how often the count asked for is given */
function quantityChance(wish: Wish): number {
  const quantity = wish.quantity;
  if (quantity <= 1 || !takesQuantity(wish.item)) return 1;
  const most = mostAlwaysGiven(wish.item);
  if (most) return quantity <= most ? 1 : 0;
  if (quantity >= QUANTITY_DIE) return 0;
  return (QUANTITY_DIE - quantity) / QUANTITY_DIE;
}

/** Out of 1, how often the enchantment asked for survives the roll. An item generated that high is not counted. */
function enchantmentChance(wish: Wish): number {
  const enchantment = wish.enchantment;
  if (enchantment === null || enchantment <= 1 || !takesEnchantment(wish.item)) return 1;
  if (enchantment > ENCHANTMENT_DIE) return 0;
  return (ENCHANTMENT_DIE + 1 - enchantment) / ENCHANTMENT_DIE;
}

// readobjnam() in src/objnam.c refuses when rn2(nartifact_exist()) is above 1. oname() has counted the new artifact by then.
function refusedRolls(artifactsExisting: number): number {
  return Math.max(0, artifactsExisting - 1);
}

/** Out of 1, how often a wish for an artifact is not refused */
function artifactChance(wish: Wish): number {
  if (!wish.artifact) return 1;
  const rolls = wish.artifactsExisting + 1;
  const refused = refusedRolls(wish.artifactsExisting);
  return (rolls - refused) / rolls;
}

/** The percent of the time the wish comes out as typed, with Luck 0 or more */
export function wishChance(wish: Wish): number {
  const chance = quantityChance(wish) * enchantmentChance(wish) * artifactChance(wish);
  return 100 * chance;
}

// touch_artifact() in src/artifact.c. It also blasts a hero with negative alignment or in a form the artifact is a bane of.
function touchText(artifact: Artifact): string | null {
  const alignment = artifact.alignment;
  if (!alignment || !hasArtifactFlag(artifact, "restr")) return null;
  if (!hasArtifactFlag(artifact, "intel")) return `A hero who is not ${alignment} is blasted 25% of the time when picking it up.`;
  const role = artifactRole(artifact);
  if (!role) return `A hero who is not ${alignment} is blasted when picking it up.`;
  return `Any role but ${role.name} is blasted when picking it up. A hero who is also not ${alignment} cannot pick it up.`;
}

function questText(artifact: Artifact): string | null {
  if (!artifact.quest) return null;
  const role = artifactRole(artifact)!;
  return `This is the ${role.name} quest artifact. A wish for your own role's quest artifact is always refused.`;
}

function artifactNote(wish: Wish): WishNote | null {
  const artifact = wish.artifact;
  if (!artifact) return null;
  const existing = wish.artifactsExisting;
  const rolls = existing + 1;
  const refused = refusedRolls(existing);
  const sentences = [
    `The game rolls 0 to ${existing}, the number of artifacts already made, and refuses the wish when the roll is above 1.`,
    `That happens ${percentOf(refused, rolls)} of the time.`,
    questText(artifact),
    `When ${nameInSentence(artifact)} is already in the game, the wish gives an ordinary ${fullName(wish.item)}.`,
    touchText(artifact),
  ];
  const text = sentences.filter((sentence) => sentence !== null).join(" ");
  return { part: typedName(artifact), outcome: refused ? "rolled" : "granted", text };
}

function bucNote(wish: Wish): WishNote | null {
  if (!wish.buc) return null;
  if (wish.buc === "cursed") return { part: "cursed", outcome: "granted", text: "Given every time." };
  return { part: wish.buc, outcome: "granted", text: `${LUCK_NOTE} With negative Luck the item comes out cursed.` };
}

function greasedNote(wish: Wish): WishNote | null {
  if (!wish.greased) return null;
  return { part: "greased", outcome: "granted", text: "Given every time on any item." };
}

function poisonedNote(wish: Wish): WishNote | null {
  if (!wish.poisoned) return null;
  if (isPoisonable(wish.item)) return { part: "poisoned", outcome: "granted", text: LUCK_NOTE };
  return {
    part: "poisoned",
    outcome: "ignored",
    text: "Only arrows, crossbow bolts, darts and shuriken can be poisoned. The word is left out.",
  };
}

function proofNote(wish: Wish): WishNote | null {
  if (!wish.proofed) return null;
  const word = proofWord(wish.item);
  if (word) return { part: word, outcome: "granted", text: LUCK_NOTE };
  return {
    part: "erodeproof",
    outcome: "ignored",
    text: "This item cannot rust, burn, corrode, rot or crack. The word is left out.",
  };
}

function enchantmentNote(wish: Wish): WishNote | null {
  const enchantment = wish.enchantment;
  if (enchantment === null) return null;
  const part = `+${enchantment}`;
  const name = fullName(wish.item);
  if (!takesEnchantment(wish.item)) {
    return { part, outcome: "ignored", text: `${capitalize(name)} has no enchantment. The number is left out.` };
  }
  if (enchantment === 0) {
    return {
      part,
      outcome: "granted",
      text: "Given every time. A wish with no number gets a rolled enchantment that can be below zero.",
    };
  }
  if (enchantment === 1) return { part, outcome: "granted", text: "Given every time." };
  const ownRoll = `An item generated at ${part} or more stays ${part}.`;
  if (enchantment > ENCHANTMENT_DIE) {
    return {
      part,
      outcome: "capped",
      text: `The game rolls 1 to ${ENCHANTMENT_DIE}. ${enchantment} is always above the roll. You get +0. ${ownRoll}`,
    };
  }
  const chances = ENCHANTMENT_DIE + 1 - enchantment;
  const rolled = `The game rolls 1 to ${ENCHANTMENT_DIE} and gives ${part} when the roll is ${enchantment} or more. That happens ${percentOf(chances, ENCHANTMENT_DIE)} of the time. A lower roll gives +0. ${ownRoll}`;
  if (enchantment === 2) return { part, outcome: "rolled", text: rolled };
  return { part, outcome: "rolled", text: `${rolled} With negative Luck a granted ${part} becomes -${enchantment}.` };
}

/** "4 to 8 charges", or both ranges for a wand whose aim varies */
function wandChargesText(item: Item): string {
  const [charges, unaimedCharges] = startingChargeRanges(item);
  if (unaimedCharges) return `${charges} charges in a game where it asks a direction, ${unaimedCharges} where it does not`;
  return `${charges} charges`;
}

function chargesNote(item: Item): WishNote | null {
  if (!hasCharges(item)) return null;
  if (item.id === "WAN_WISHING") {
    return {
      part: "charges",
      outcome: "capped",
      text: "It comes with no charges. It is (1:-1) 90% of the time and (1:0) otherwise. It counts as recharged once. A wand of wishing explodes when it is recharged a second time.",
    };
  }
  const charges = item.class === "wand" ? wandChargesText(item) : `${TOOL_CHARGES[item.id]} charges`;
  return {
    part: "charges",
    outcome: "rolled",
    text: `The game rolls ${charges}. A number in the wish can lower them and cannot raise them.`,
  };
}

/** What the game does with each part of the wish, in the order of the text */
export function wishNotes(wish: Wish): WishNote[] {
  const notes = [
    quantityNote(wish),
    bucNote(wish),
    greasedNote(wish),
    poisonedNote(wish),
    proofNote(wish),
    enchantmentNote(wish),
    artifactNote(wish),
    itemNote(wish.item),
    chargesNote(wish.item),
  ];
  return notes.filter((note): note is WishNote => note !== null);
}
