import { attacksFromAfar } from "./monster-attacks";
import { corpseText, hasDeadlyCorpse, lastingGifts, leavesCorpse } from "./monster-corpse";
import { isCovetous, isFoodTameable, isTameable } from "./monster-taming";
import { generatedAs, hasFlag, resistanceName, type Monster } from "./monsters";
import { capitalize } from "./text";

/** onscary() in src/monmove.c. Shopkeepers and guards are @, and the Riders are unique. */
export function ignoresElbereth(monster: Monster): boolean {
  if (monster.sym === "@" || monster.id === "MINOTAUR" || monster.id === "ANGEL" || generatedAs(monster, "uniq")) return true;
  return hasFlag(monster, "minion", "m2") && typeof monster.align === "number" && monster.align > 0;
}

// hates_silver() in src/mondata.c
function hatesSilver(monster: Monster): boolean {
  if (hasFlag(monster, "were", "m2") || hasFlag(monster, "demon", "m2")) return true;
  return monster.sym === "V" || monster.id === "SHADE" || (monster.sym === "i" && monster.id !== "TENGU");
}

export function alignmentText(align: Monster["align"]): string {
  if (align === "unaligned") return "Unaligned";
  if (align > 0) return `Lawful (${align})`;
  return align < 0 ? `Chaotic (${align})` : "Neutral";
}

const TRAIT_WORDS: [flag: string, set: "m1" | "m2" | "m3", words: string][] = [
  ["fly", "m1", "flies"],
  ["swim", "m1", "swims"],
  ["amphibious", "m1", "amphibious"],
  ["wallwalk", "m1", "walks through walls"],
  ["tunnel", "m1", "digs"],
  ["see_invis", "m1", "sees invisible"],
  ["regen", "m1", "regenerates"],
  ["hide", "m1", "hides under items"],
  ["conceal", "m1", "hides"],
  ["undead", "m2", "undead"],
  ["demon", "m2", "demon"],
  ["peaceful", "m2", "always peaceful"],
  ["hostile", "m2", "always hostile"],
  ["domestic", "m2", "can be a pet"],
  ["wander", "m2", "wanders"],
  ["stalk", "m2", "follows you up and down stairs"],
  ["collect", "m2", "picks up items"],
  ["greedy", "m2", "picks up gold"],
  ["jewels", "m2", "picks up gems"],
  ["magic", "m2", "picks up magic items"],
  ["infravisible", "m3", "visible by infravision"],
  ["displaces", "m3", "swaps places with other monsters"],
];

/** Its traits as a comma-separated phrase */
export function traitWords(monster: Monster): string {
  return TRAIT_WORDS.filter(([flag, set]) => hasFlag(monster, flag, set))
    .map(([, , words]) => words)
    .join(", ");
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
  add(attacksFromAfar(monster), "ranged", "Attacks from a distance.");
  if (generatedAs(monster, "lgroup")) badges.push(gray("large groups", "Turns up in a group. Two times in three the group is large."));
  else if (generatedAs(monster, "sgroup")) badges.push(gray("groups", "Half the time it turns up with a small group."));
  add(hasFlag(monster, "stalk", "m2"), "follows on stairs", "Follows you up or down stairs when it is next to you.");
  add(hasFlag(monster, "tport"), "teleports", "Teleports around the level.");
  add(isCovetous(monster) || hasFlag(monster, "wantsarti", "m3"), "covetous", "Teleports next to you. When it is hurt, it teleports to the stairs and heals.");
  add(hasFlag(monster, "shapeshifter", "m2"), "shapeshifter", "Turns into other monsters.");
  add(hasFlag(monster, "were", "m2"), "changes form", "Switches between its human and animal forms.");
  add(hasFlag(monster, "see_invis"), "sees invisible", "Sees you when you are invisible.");
  add(hasFlag(monster, "fly"), "flies", "Crosses water and lava.");
  add(hasFlag(monster, "swim"), "swims", "Moves through water.");
  add(hasFlag(monster, "wallwalk"), "through walls", "Moves through walls and solid rock.");
  add(hasFlag(monster, "tunnel"), "digs", hasFlag(monster, "needpick") ? "Digs through walls and rock while it carries a pick." : "Digs through walls and rock.");
  add(hasFlag(monster, "amorphous"), "under doors", "Flows under closed doors.");
  add(hasFlag(monster, "rockthrow", "m2"), "boulders", "Throws boulders and walks through squares that hold one.");
  add(hasFlag(monster, "metallivore"), "eats metal", "Eats metal items lying on the floor.");
  add(hasFlag(monster, "hide") || hasFlag(monster, "conceal"), "hides", "Hides until you come close.");
  add(hasFlag(monster, "regen"), "regenerates", "Regains 1 HP every turn. Other monsters regain 1 every 20 turns.");
  add(hasFlag(monster, "mindless"), "mindless", "Telepathy does not show it.");
  add(hasFlag(monster, "undead", "m2"), "undead", "Blessed weapons do extra damage. Level drain does not affect it.");
  add(hasFlag(monster, "demon", "m2"), "demon", "Blessed weapons do extra damage. Level drain does not affect it.");
  add(hatesSilver(monster), "hates silver", "Silver weapons do extra damage.");
  const resistances = monster.res.map(resistanceName).join(", ");
  add(monster.res.length > 0, `resists ${resistances}`, `Not affected by ${resistances}.`);
  add(hasFlag(monster, "peaceful", "m2"), "peaceful", "Always peaceful when it is created.");
  return badges;
}

function tamingBadges(monster: Monster): Badge[] {
  const badges: Badge[] = [];
  if (isFoodTameable(monster)) badges.push({ label: "tame: food", tip: "Throwing the right food at it tames it.", color: "bright-green" });
  if (!isTameable(monster)) badges.push(gray("untameable", "Neither food nor taming magic makes it a pet."));
  return badges;
}

function corpseBadges(monster: Monster): Badge[] {
  if (!leavesCorpse(monster)) return [];
  if (hasDeadlyCorpse(monster)) return [{ label: "deadly corpse", tip: corpseText(monster), color: "red" }];
  const badges: Badge[] = [];
  if (hasFlag(monster, "were", "m2")) badges.push({ label: "lycanthropy corpse", tip: "Eating it gives you lycanthropy.", color: "magenta" });
  if (hasFlag(monster, "pois")) badges.push({ label: "poisonous corpse", tip: "Eating it usually costs Strength and HP. Poison resistance stops it.", color: "green" });
  if (hasFlag(monster, "acid")) badges.push({ label: "acidic corpse", tip: "Eating it does a little acid damage. It cures stoning.", color: "white" });
  const gifts = lastingGifts(monster);
  if (gifts.length) {
    const chances = gifts.map(({ gift, chance }) => `${gift.name} ${chance}%`).join(", ");
    const names = gifts.map(({ gift }) => gift.shortName).join(", ");
    badges.push({ label: `gives ${names}`, tip: `Chance that eating one corpse gives you: ${chances}.`, color: "bright-cyan" });
  }
  return badges;
}

/** The badges on the full card. Elbereth has its own line there. */
export function cardBadges(monster: Monster): Badge[] {
  return [...traitBadges(monster), ...tamingBadges(monster), ...corpseBadges(monster)];
}

/** The badges on the small card. Only a monster that ignores Elbereth gets a badge for it. */
export function smallCardBadges(monster: Monster): Badge[] {
  const elbereth: Badge[] = ignoresElbereth(monster) ? [{ label: "no Elbereth", tip: "Elbereth does not scare it.", color: "red", outlined: true }] : [];
  return [...elbereth, ...cardBadges(monster)];
}

const FREQUENCY_WORDS = ["never at random", "very rare", "rare", "uncommon", "common", "very common", "very common", "very common"];

export function isRandomlyGenerated(monster: Monster): boolean {
  return monster.freq > 0 && !generatedAs(monster, "nogen") && !generatedAs(monster, "uniq");
}

export function frequencyWord(monster: Monster): string {
  if (generatedAs(monster, "uniq")) return "Unique";
  if (!isRandomlyGenerated(monster)) return "Never at random";
  return capitalize(FREQUENCY_WORDS[monster.freq]);
}

/** "in small groups", "only in Gehennom" */
export function groupsAndPlaces(monster: Monster): string[] {
  const phrases: string[] = [];
  if (generatedAs(monster, "lgroup")) phrases.push("in large groups");
  else if (generatedAs(monster, "sgroup")) phrases.push("in small groups");
  if (generatedAs(monster, "hell")) phrases.push("only in Gehennom");
  else if (generatedAs(monster, "nohell")) phrases.push("not in Gehennom");
  return phrases;
}

const RARITY_COLORS = [null, "magenta", "blue", "cyan", "green", "gray"];

export function rarityColor(monster: Monster): string {
  return isRandomlyGenerated(monster) ? RARITY_COLORS[Math.min(5, monster.freq)]! : "gray";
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
  tip: string;
}

// A monster at speed 12, your own speed without intrinsic speed, fills half the bar
const FULL_SPEED = 24;
// 14 of the 385 monsters are above difficulty 30
const FULL_DIFFICULTY = 30;

export function statBars(monster: Monster): StatBar[] {
  return [
    {
      icon: "run",
      label: "Speed",
      value: String(monster.speed),
      fill: Math.min(1, monster.speed / FULL_SPEED),
      mark: 12 / FULL_SPEED,
      tip: `Speed ${monster.speed}. The mark is 12, your speed without intrinsic speed.`,
    },
    {
      icon: "shield",
      label: "AC",
      value: String(monster.ac),
      // monster AC runs from 10 down to -10
      fill: Math.max(0, Math.min(1, (10 - monster.ac) / 20)),
      tip: `Armor class ${monster.ac}. Lower is harder to hit. The bar fills as AC drops.`,
    },
    {
      icon: "sparkles",
      label: "MR",
      value: `${monster.mr}%`,
      fill: Math.min(1, monster.mr / 100),
      tip: `Magic resistance ${monster.mr}%: how often it resists wands and spells.`,
    },
    {
      icon: "stairs-down",
      label: "Diff",
      value: String(monster.diff),
      fill: Math.min(1, monster.diff / FULL_DIFFICULTY),
      tip: `Difficulty ${monster.diff}. It can appear at random once (dungeon level + your level) ÷ 2 reaches ${monster.diff}. The bar is full at ${FULL_DIFFICULTY}.`,
    },
  ];
}

/** A run of a stat bar's text drawn one way */
export interface BarRun {
  text: string;
  /** Inside the filled part, so drawn in inverse video */
  filled: boolean;
  /** Starts at the reference mark */
  marked: boolean;
}

// A bar too long to leave room after it keeps the value inside its end
function valueStart(bar: StatBar, filledWidth: number, width: number): number {
  const afterBar = Math.max(bar.label.length, filledWidth) + 1;
  if (afterBar + bar.value.length <= width) return afterBar;
  return filledWidth - bar.value.length;
}

/**
 * A stat as one line of text in inverse video up to its value, the way the game's
 * hitpointbar option draws HP on the status line.
 */
export function barRuns(bar: StatBar, width: number): BarRun[] {
  const filledWidth = Math.round(bar.fill * width);
  const start = valueStart(bar, filledWidth, width);
  const text = (bar.label + " ".repeat(start - bar.label.length) + bar.value).padEnd(width);
  const markAt = bar.mark === undefined ? null : Math.round(bar.mark * width);
  const cuts = [0, filledWidth, width, ...(markAt === null ? [] : [markAt, markAt + 1])].sort((a, b) => a - b);
  const runs: BarRun[] = [];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const from = cuts[i];
    const to = cuts[i + 1];
    if (to === from) continue;
    runs.push({ text: text.slice(from, to), filled: from < filledWidth, marked: from === markAt });
  }
  return runs;
}
