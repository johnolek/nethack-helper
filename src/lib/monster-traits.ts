import { attacksFromAfar, neverAttacks, type EffectIcon, type SpecialAttribute, type MonsterEffect } from "./monster-attacks";
import { corpseSentences, corpseText, hasDeadlyCorpse, lastingGifts, leavesCorpse, unbadgedCorpseEffects } from "./monster-corpse";
import { foodTamingFacts, isCovetous, isFoodTameable, isTameable, throwingFoods } from "./monster-taming";
import { generatedAs, hasFlag, resistanceName, type Monster } from "./monsters";
import { capitalize, percent } from "./text";

/** onscary() in src/monmove.c. Shopkeepers and guards are @, and the Riders are unique. */
export function ignoresElbereth(monster: Monster): boolean {
  if (monster.symbol === "@" || monster.id === "MINOTAUR" || monster.id === "ANGEL" || generatedAs(monster, "uniq")) return true;
  return hasFlag(monster, "minion") && typeof monster.alignment === "number" && monster.alignment > 0;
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

const TRAIT_WORDS: [flag: string, words: string][] = [
  ["fly", "flies"],
  ["swim", "swims"],
  ["amphibious", "amphibious"],
  ["wallwalk", "walks through walls"],
  ["tunnel", "digs"],
  ["see_invis", "sees invisible"],
  ["regen", "regenerates"],
  ["hide", "hides under items"],
  ["conceal", "hides"],
  ["undead", "undead"],
  ["demon", "demon"],
  ["peaceful", "always peaceful"],
  ["hostile", "always hostile"],
  ["domestic", "can be a pet"],
  ["wander", "wanders"],
  ["stalk", "follows you up and down stairs"],
  ["collect", "picks up items"],
  ["greedy", "picks up gold"],
  ["jewels", "picks up gems"],
  ["magic", "picks up magic items"],
  ["infravisible", "visible by infravision"],
  ["displaces", "swaps places with other monsters"],
];


// The card already shows these as an icon or a badge
const FLAGS_ON_CARD = ["fly", "swim", "wallwalk", "tunnel", "see_invis", "regen", "hide", "conceal", "undead", "demon", "peaceful", "domestic", "stalk"];

/** Its traits the card leaves out */
export function offCardTraits(monster: Monster): string[] {
  return TRAIT_WORDS.filter(([flag]) => hasFlag(monster, flag) && !FLAGS_ON_CARD.includes(flag)).map(([, words]) => words);
}

/** A fact shown as a small label on a monster card */
export interface Badge {
  label: string;
  tip: string;
  color: string;
  outlined?: boolean;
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

function corpseBadges(monster: Monster): Badge[] {
  if (!leavesCorpse(monster)) return [];
  if (hasDeadlyCorpse(monster)) return [{ label: "deadly corpse", tip: corpseText(monster), color: "red" }];
  const badges: Badge[] = [];
  if (hasFlag(monster, "were")) badges.push({ label: "lycanthropy corpse", tip: "Eating it gives you lycanthropy.", color: "magenta" });
  if (hasFlag(monster, "pois")) badges.push({ label: "poisonous corpse", tip: "Eating it usually costs Strength and HP. Poison resistance stops it.", color: "green" });
  if (hasFlag(monster, "acid")) badges.push({ label: "acidic corpse", tip: "Eating it does a little acid damage. It cures stoning.", color: "white" });
  const gifts = lastingGifts(monster);
  if (gifts.length) {
    const chances = gifts.map(({ gift, chance }) => `${gift.name} ${percent(chance)}`).join(", ");
    const names = gifts.map(({ gift }) => gift.shortName).join(", ");
    badges.push({ label: `gives ${names}`, tip: `Chance that eating one corpse gives you: ${chances}.`, color: "bright-cyan" });
  }
  return badges;
}

/** What eating it does beyond its card's corpse badges, or "" when the badges say it all */
export function offCardCorpseText(monster: Monster): string {
  if (!leavesCorpse(monster)) return "Leaves no corpse.";
  // A corpse that kills is worth saying twice
  if (hasDeadlyCorpse(monster)) return corpseText(monster);
  const effects = unbadgedCorpseEffects(monster);
  if (effects.length) return corpseSentences(effects);
  return corpseBadges(monster).length ? "" : "No effect when eaten fresh.";
}

function grayIcon(label: string, icon: SpecialAttribute["icon"], tip: string): SpecialAttribute {
  return { label, icon, color: "gray", tip };
}

/** The traits drawn as icons at the top of the card */
export function traitEffects(monster: Monster): MonsterEffect[] {
  const attributes: SpecialAttribute[] = [];
  const add = (applies: boolean, attribute: SpecialAttribute) => {
    if (applies) attributes.push(attribute);
  };
  add(neverAttacks(monster), { label: "doesn't attack", icon: "sword-off", color: "bright-green", tip: "It does nothing to you on its own turn." });
  add(attacksFromAfar(monster), grayIcon("ranged", "target-arrow", "Attacks from a distance."));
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
  icon: EffectIcon;
  color: string;
}

const RESIST_LOOKS: Record<string, { icon: EffectIcon; color: string }> = {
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

/** The badges on the full card */
export function cardBadges(monster: Monster): Badge[] {
  return [...traitBadges(monster), ...tamingBadges(monster), ...corpseBadges(monster)];
}

/** The badges on the small card. Only a monster that ignores Elbereth gets a badge for it. */
export function smallCardBadges(monster: Monster): Badge[] {
  const elbereth: Badge[] = ignoresElbereth(monster) ? [{ label: "no Elbereth", tip: elberethText(monster), color: "red", outlined: true }] : [];
  return [...elbereth, ...cardBadges(monster)];
}

const FREQUENCY_WORDS = ["never created at random", "very rare", "rare", "uncommon", "common", "very common", "very common", "very common"];

// uncommon() in src/makemon.c leaves lawful monsters out in Gehennom and Gehennom-only monsters out everywhere else
function isLawfulAndOnlyInGehennom(monster: Monster): boolean {
  return generatedAs(monster, "hell") && monster.alignment !== "unaligned" && monster.alignment > 0;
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
// 14 of the 385 monsters are above difficulty 30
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
