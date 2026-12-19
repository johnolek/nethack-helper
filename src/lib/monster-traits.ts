import type { IconName } from "../components/Icon.svelte";
import { attacksFromAfar, neverAttacks, type SpecialAttribute, type MonsterEffect } from "./monster-attacks";
import { corpseSentences, corpseText, hasDeadlyCorpse, lastingGifts, leavesCorpse, unbadgedCorpseEffects } from "./monster-corpse";
import { foodTamingFacts, isCovetous, isFoodTameable, isTameable, throwingFoods } from "./monster-taming";
import { alignmentWord, peaceText } from "./monster-peace";
import { generatedAs, hasFlag, isLawful, resistanceName, type Monster } from "./monsters";
import { capitalize, listWithAnd, percent } from "./text";

/** onscary() in src/monmove.c. Shopkeepers and guards are @, and the Riders are unique. */
export function ignoresElbereth(monster: Monster): boolean {
  if (monster.symbol === "@" || monster.id === "MINOTAUR" || monster.id === "ANGEL" || generatedAs(monster, "uniq")) return true;
  return hasFlag(monster, "minion") && isLawful(monster);
}

export function elberethText(monster: Monster): string {
  return ignoresElbereth(monster) ? "Elbereth does not scare it." : "Elbereth scares it.";
}

// hates_silver() in src/mondata.c
function hatesSilver(monster: Monster): boolean {
  if (hasFlag(monster, "were") || hasFlag(monster, "demon")) return true;
  return monster.symbol === "V" || monster.id === "SHADE" || (monster.symbol === "i" && monster.id !== "TENGU");
}

export function alignmentText(alignment: Monster["alignment"]): string {
  if (alignment === "unaligned") return "Unaligned";
  if (alignment > 0) return `Lawful (${alignment})`;
  return alignment < 0 ? `Chaotic (${alignment})` : "Neutral";
}

/** A fact shown as a small label on a monster card */
export interface Badge {
  label: string;
  tip: string;
  color: string;
  outlined?: boolean;
  /** Drawn instead of the label */
  icon?: IconName;
}

function gray(label: string, tip: string): Badge {
  return { label, tip, color: "gray" };
}

function traitBadges(monster: Monster): Badge[] {
  const badges: Badge[] = [];
  const add = (applies: boolean, label: string, tip: string) => {
    if (applies) badges.push(gray(label, tip));
  };
  if (generatedAs(monster, "lgroup")) badges.push(gray("large groups", "Created at random, it comes in a group. The group is large 67% of the time."));
  else if (generatedAs(monster, "sgroup")) badges.push(gray("groups", "Created at random, it comes with a small group 50% of the time."));
  add(hasFlag(monster, "stalk"), "follows on stairs", "Follows you up or down stairs when it is next to you.");
  add(hasFlag(monster, "see_invis"), "sees invisible", "Sees you when you are invisible.");
  add(hasFlag(monster, "swim"), "swims", "Moves through water.");
  add(hasFlag(monster, "tunnel"), "digs", hasFlag(monster, "needpick") ? "Digs through walls and rock while it carries a pick." : "Digs through walls and rock.");
  add(hasFlag(monster, "amorphous"), "under doors", "Flows under closed doors.");
  add(hasFlag(monster, "rockthrow"), "boulders", "Throws boulders and walks through squares that hold one.");
  add(hasFlag(monster, "metallivore"), "eats metal", "Eats metal items lying on the floor.");
  add(hasFlag(monster, "mindless"), "mindless", "Telepathy does not show it.");
  add(hasFlag(monster, "undead"), "undead", "Blessed weapons do extra damage. Level drain does not affect it.");
  add(hasFlag(monster, "demon"), "demon", "Blessed weapons do extra damage. Level drain does not affect it.");
  add(hatesSilver(monster), "hates silver", "Silver weapons do extra damage.");
  add(hasFlag(monster, "peaceful"), "peaceful", "It is always peaceful when it is created.");
  return badges;
}

function tamingBadges(monster: Monster): Badge[] {
  const badges: Badge[] = [];
  const foods = throwingFoods(monster);
  if (foods.length === 1) badges.push({ label: `tame: ${foods[0]}`, tip: foodTamingFacts(monster)!.join(" "), color: "yellow" });
  else if (isFoodTameable(monster)) badges.push({ label: "tame: food", tip: "Throwing the right food at it tames it.", color: "bright-green" });
  if (!isTameable(monster)) badges.push(gray("untameable", "Neither food nor taming magic makes it a pet."));
  return badges;
}

function deadlyCorpseBadges(monster: Monster): Badge[] {
  if (!leavesCorpse(monster) || !hasDeadlyCorpse(monster)) return [];
  return [{ label: "deadly corpse", tip: corpseText(monster), color: "red" }];
}

function corpseBadges(monster: Monster): Badge[] {
  if (!leavesCorpse(monster) || hasDeadlyCorpse(monster)) return [];
  const badges: Badge[] = [];
  if (hasFlag(monster, "were")) badges.push({ label: "lycanthropy corpse", tip: "Eating it gives you lycanthropy.", color: "magenta" });
  if (hasFlag(monster, "pois")) badges.push({ label: "poisonous corpse", tip: "Eating it usually costs Strength and HP. Poison resistance stops it.", color: "green" });
  if (hasFlag(monster, "acid")) badges.push({ label: "acidic corpse", tip: "Eating it does a little acid damage. It cures stoning.", color: "white" });
  return badges;
}

function giftBadges(monster: Monster): Badge[] {
  const gifts = lastingGifts(monster);
  if (!gifts.length) return [];
  const chances = gifts.map(({ gift, chance }) => `${gift.name} ${percent(chance)}`).join(", ");
  const names = gifts.map(({ gift }) => gift.shortName).join(", ");
  return [{ label: `gives ${names}`, tip: `Chance that eating one corpse gives you: ${chances}.`, color: "bright-cyan" }];
}

/** What eating it does beyond its card's corpse badges and danger lines, or "" when those say it all */
export function offCardCorpseText(monster: Monster): string {
  if (!leavesCorpse(monster)) return "Leaves no corpse.";
  // A corpse that kills is worth saying twice
  if (hasDeadlyCorpse(monster)) return corpseText(monster);
  const effects = unbadgedCorpseEffects(monster);
  if (effects.length) return corpseSentences(effects);
  const said = corpseBadges(monster).length || lastingGifts(monster).length;
  return said ? "" : "No effect when eaten fresh.";
}

function grayIcon(label: string, icon: SpecialAttribute["icon"], tip: string): SpecialAttribute {
  return { label, icon, color: "gray", tip };
}

/** How it attacks, drawn as icons at the top of the card */
export function attackTraitEffects(monster: Monster): MonsterEffect[] {
  const attributes: SpecialAttribute[] = [];
  const add = (applies: boolean, attribute: SpecialAttribute) => {
    if (applies) attributes.push(attribute);
  };
  add(neverAttacks(monster), { label: "doesn't attack", icon: "sword-off", color: "bright-green", tip: "It does nothing to you on its own turn." });
  add(attacksFromAfar(monster), grayIcon("ranged", "target-arrow", "Attacks from a distance."));
  return attributes.map((effect) => ({ effect, passive: false }));
}

/** How it moves, hides and heals */
export function habitEffects(monster: Monster): MonsterEffect[] {
  const attributes: SpecialAttribute[] = [];
  const add = (applies: boolean, attribute: SpecialAttribute) => {
    if (applies) attributes.push(attribute);
  };
  add(isCovetous(monster) || hasFlag(monster, "wantsarti"), grayIcon("covetous", "magnet", "Teleports next to you. When it is hurt, it teleports to the stairs and heals."));
  add(hasFlag(monster, "tport"), grayIcon("teleports", "arrows-random", "Moves around the level by teleporting."));
  add(hasFlag(monster, "wallwalk"), grayIcon("through walls", "wall", "Moves through walls and solid rock."));
  add(hasFlag(monster, "fly"), grayIcon("flies", "feather", "Crosses water and lava."));
  add(hasFlag(monster, "hide") || hasFlag(monster, "conceal"), grayIcon("hides", "spy", "You do not see it until you come close."));
  add(hasFlag(monster, "shapeshifter"), grayIcon("shapeshifter", "transform", "Turns into other monsters."));
  add(hasFlag(monster, "were"), grayIcon("changes form", "paw", "Switches between its human and animal forms."));
  add(hasFlag(monster, "regen"), grayIcon("regenerates", "heart-plus", "Regains 1 HP every turn. Other monsters regain 1 every 20 turns."));
  return attributes.map((effect) => ({ effect, passive: false }));
}

/** A resistance drawn as a badge under the card's art */
export interface ResistBadge {
  name: string;
  icon: IconName;
  color: string;
}

const RESIST_LOOKS: Record<string, { icon: IconName; color: string }> = {
  fire: { icon: "flame", color: "red" },
  cold: { icon: "snowflake", color: "cyan" },
  sleep: { icon: "zzz", color: "blue" },
  disint: { icon: "atom-2", color: "white" },
  elec: { icon: "bolt", color: "yellow" },
  poison: { icon: "flask", color: "green" },
  acid: { icon: "droplet", color: "bright-green" },
  stone: { icon: "mountain", color: "gray" },
};

export function resistBadges(monster: Monster): ResistBadge[] {
  return monster.resists.map((resistance) => ({ name: resistanceName(resistance), ...RESIST_LOOKS[resistance]! }));
}

const ALIGNMENT_COLORS: Record<string, string> = { lawful: "cyan", neutral: "green", chaotic: "red", unaligned: "gray" };

// priestini() in src/priest.c and makemon() in src/makemon.c give each priest the alignment of its temple
const TEMPLE_ALIGNED_IDS = ["ALIGNED_CLERIC", "HIGH_CLERIC"];

function alignmentBadges(monster: Monster): Badge[] {
  if (TEMPLE_ALIGNED_IDS.includes(monster.id)) return [];
  const word = alignmentWord(monster);
  return [{ label: word, tip: `${alignmentText(monster.alignment)}. ${peaceText(monster)}`, color: ALIGNMENT_COLORS[word]! }];
}

// MZ_HUMAN is MZ_MEDIUM in include/monflag.h
const SIZE_WORDS: Record<string, string> = { tiny: "tiny", small: "small", medium: "medium", human: "medium", large: "large", huge: "huge", gigantic: "gigantic" };
// bigmonst() in include/mondata.h
const BIG_SIZES = ["large", "huge", "gigantic"];

function sizeBadges(monster: Monster): Badge[] {
  const word = SIZE_WORDS[monster.size];
  if (!word) return [];
  const weapons = BIG_SIZES.includes(monster.size) ? " Counts as large for weapon damage." : "";
  return [{ label: word, tip: `Weight ${monster.weight}.${weapons}`, color: "gray", outlined: true }];
}

function genocideBadge(monster: Monster): Badge {
  if (generatedAs(monster, "geno")) return { label: "can be genocided", icon: "radioactive", tip: "Can be genocided.", color: "green" };
  return { label: "cannot be genocided", icon: "radioactive-off", tip: "Cannot be genocided.", color: "gray" };
}

const PICKS_UP: [flag: string, words: string][] = [
  ["collect", "items"],
  ["greedy", "gold"],
  ["jewels", "gems"],
  ["magic", "magic items"],
];

function pickUpBadges(monster: Monster): Badge[] {
  const things = PICKS_UP.filter(([flag]) => hasFlag(monster, flag)).map(([, words]) => words);
  if (!things.length) return [];
  return [{ label: "picks up items", icon: "backpack", tip: `Picks up ${listWithAnd(things)}.`, color: "gray" }];
}

function portraitTraitBadges(monster: Monster): Badge[] {
  const badges: Badge[] = [];
  if (hasFlag(monster, "amphibious")) badges.push({ label: "amphibious", icon: "swimming", tip: "Breathes underwater.", color: "gray" });
  if (hasFlag(monster, "displaces")) badges.push({ label: "swaps places", icon: "arrows-exchange", tip: "Swaps places with other monsters.", color: "gray" });
  return badges;
}

/** The facts along the bottom of the full card's portrait, after its resistances */
export function portraitBadges(monster: Monster): Badge[] {
  const habits = habitEffects(monster).map(({ effect }) => ({ label: effect.label, icon: effect.icon, tip: `${capitalize(effect.label)}. ${effect.tip}`, color: effect.color }));
  return [...alignmentBadges(monster), ...sizeBadges(monster), genocideBadge(monster), ...habits, ...pickUpBadges(monster), ...portraitTraitBadges(monster)];
}

/** The badges on the full card. Its danger lines say what a deadly corpse or a corpse's gifts do. */
export function cardBadges(monster: Monster): Badge[] {
  return [...traitBadges(monster), ...tamingBadges(monster), ...corpseBadges(monster)];
}

/** The badges on the small card. Only a monster that ignores Elbereth gets a badge for it. */
export function smallCardBadges(monster: Monster): Badge[] {
  const elbereth: Badge[] = ignoresElbereth(monster) ? [{ label: "no Elbereth", tip: elberethText(monster), color: "red", outlined: true }] : [];
  return [...elbereth, ...cardBadges(monster), ...deadlyCorpseBadges(monster), ...giftBadges(monster)];
}

const FREQUENCY_WORDS = ["never created at random", "very rare", "rare", "uncommon", "common", "very common", "very common", "very common"];

// uncommon() in src/makemon.c leaves lawful monsters out in Gehennom and Gehennom-only monsters out everywhere else
function isLawfulAndOnlyInGehennom(monster: Monster): boolean {
  return generatedAs(monster, "hell") && isLawful(monster);
}

export function isRandomlyGenerated(monster: Monster): boolean {
  if (isLawfulAndOnlyInGehennom(monster)) return false;
  return monster.frequency > 0 && !generatedAs(monster, "nogen") && !generatedAs(monster, "uniq");
}

export function frequencyWord(monster: Monster): string {
  if (generatedAs(monster, "uniq")) return "Unique";
  if (!isRandomlyGenerated(monster)) return "Never created at random";
  return capitalize(FREQUENCY_WORDS[monster.frequency]);
}

/** "in a group", "only in Gehennom" */
export function groupsAndPlaces(monster: Monster): string[] {
  const phrases: string[] = [];
  if (generatedAs(monster, "lgroup")) phrases.push("in a group");
  else if (generatedAs(monster, "sgroup")) phrases.push("with a small group 50% of the time");
  if (generatedAs(monster, "hell")) phrases.push("only in Gehennom");
  else if (generatedAs(monster, "nohell")) phrases.push("not in Gehennom");
  return phrases;
}

const RARITY_COLORS = [null, "magenta", "blue", "cyan", "green", "gray"];

export function rarityColor(monster: Monster): string {
  return isRandomlyGenerated(monster) ? RARITY_COLORS[Math.min(5, monster.frequency)]! : "gray";
}

/** A stat drawn as a bar that fills up to its value */
export interface StatBar {
  icon: "run" | "shield" | "sparkles" | "stairs-down";
  label: string;
  value: string;
  /** 0 to 1 */
  fill: number;
  /** Where a reference mark sits, 0 to 1 */
  mark?: number;
  color: BarColor;
  tip: string;
}

type BarColor = "green" | "yellow" | "red";

/** Green for the low third of a bar, yellow for the middle, red for the top */
export function fillColor(fill: number): BarColor {
  if (fill < 1 / 3) return "green";
  if (fill < 2 / 3) return "yellow";
  return "red";
}

// Your own speed without intrinsic speed
const PLAYER_SPEED = 12;

/** Green for a monster slower than you, yellow for one as fast, red for a faster one */
export function speedColor(speed: number): BarColor {
  if (speed < PLAYER_SPEED) return "green";
  if (speed === PLAYER_SPEED) return "yellow";
  return "red";
}

const FULL_SPEED = 2 * PLAYER_SPEED;
// 13 of the 383 monsters are above difficulty 30
const FULL_DIFFICULTY = 30;

export function statBars(monster: Monster): StatBar[] {
  // monster AC runs from 10 down to -10
  const acFill = Math.max(0, Math.min(1, (10 - monster.ac) / 20));
  const magicResistanceFill = Math.min(1, monster.magicResistance / 100);
  const difficultyFill = Math.min(1, monster.difficulty / FULL_DIFFICULTY);
  return [
    {
      icon: "run",
      label: "Speed",
      value: String(monster.speed),
      fill: Math.min(1, monster.speed / FULL_SPEED),
      mark: PLAYER_SPEED / FULL_SPEED,
      color: speedColor(monster.speed),
      tip: `Speed ${monster.speed}. The mark is 12, your speed without intrinsic speed.`,
    },
    {
      icon: "shield",
      label: "AC",
      value: String(monster.ac),
      fill: acFill,
      color: fillColor(acFill),
      tip: `AC ${monster.ac}. A lower AC is harder to hit. The bar fills as AC drops.`,
    },
    {
      icon: "sparkles",
      label: "MR",
      value: `${monster.magicResistance}%`,
      fill: magicResistanceFill,
      color: fillColor(magicResistanceFill),
      tip: `MR is magic resistance. It resists wands and spells ${monster.magicResistance}% of the time.`,
    },
    {
      icon: "stairs-down",
      label: "Diff",
      value: String(monster.difficulty),
      fill: difficultyFill,
      color: fillColor(difficultyFill),
      tip: `Difficulty ${monster.difficulty} of ${FULL_DIFFICULTY}.`,
    },
  ];
}
