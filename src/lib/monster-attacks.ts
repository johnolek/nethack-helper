import type { Attack, Monster } from "./monsters";

const ATTACK_KINDS: Record<string, string> = {
  bite: "Bite",
  claw: "Claw",
  kick: "Kick",
  butt: "Butt",
  tuch: "Touch",
  stng: "Sting",
  hugs: "Hug",
  spit: "Spit",
  engl: "Engulf",
  brea: "Breath",
  expl: "Explodes at you",
  boom: "When it dies",
  gaze: "Gaze",
  tent: "Tentacles",
  weap: "Weapon",
  magc: "Spell",
  none: "When you hit it",
};

const ATTACK_EFFECTS: Record<string, string> = {
  phys: "",
  magm: "magic missile",
  fire: "fire",
  cold: "cold",
  slee: "sleep",
  disn: "disintegration",
  elec: "shock",
  drst: "poison (Str)",
  acid: "acid",
  blnd: "blindness",
  stun: "stun",
  slow: "slows",
  plys: "paralysis",
  drli: "level drain",
  dren: "energy drain",
  legs: "wounds legs",
  ston: "stoning",
  stck: "sticks to you",
  sgld: "gold theft",
  sitm: "item theft",
  sedu: "charms and steals",
  tlpt: "teleportation",
  rust: "rust",
  conf: "confusion",
  dgst: "digestion",
  heal: "healing",
  wrap: "wraps and drowns",
  were: "lycanthropy",
  drdx: "poison (Dex)",
  drco: "poison (Con)",
  drin: "eats brain (Int)",
  dise: "disease",
  dcay: "rot",
  ssex: "seduction",
  halu: "hallucination",
  deth: "death",
  pest: "disease",
  famn: "hunger",
  slim: "turns you to slime",
  ench: "disenchantment",
  corr: "corrosion",
  poly: "polymorph",
  clrc: "clerical spells",
  spel: "wizard spells",
  rbre: "random breath",
  samu: "Amulet theft",
  curs: "intrinsic theft",
};

export function attackKind(attack: Attack): string {
  return ATTACK_KINDS[attack.kind] ?? attack.kind;
}

/** What the attack does beyond plain damage, or "" */
export function attackEffect(attack: Attack): string {
  return ATTACK_EFFECTS[attack.effect] ?? "";
}

/** The damage dice as "2d6". No dice count means level + 1 dice. */
export function attackDice(attack: Attack): string {
  const { kind, effect, dice, sides } = attack;
  if (kind === "none" && effect === "plys") return "";
  if (dice) return `${dice}d${sides}`;
  return sides ? `(level+1)d${sides}` : "";
}

/** One attack as a line: "Bite 1d6: poison (Str)" */
export function attackText(attack: Attack): string {
  const effect = ATTACK_EFFECTS[attack.effect] ?? (attack.effect === "phys" ? "" : attack.effect);
  const dice = attackDice(attack);
  let text = attackKind(attack) + (dice ? ` ${dice}` : "");
  if (effect) text += `: ${effect}`;
  if (attack.kind === "weap") text += " plus its weapon";
  return text;
}

/** An attack it makes on its own turn, by other means than a spell */
export function isActive(attack: Attack): boolean {
  return attack.kind !== "none" && attack.kind !== "boom" && attack.kind !== "magc";
}

// mattacku() in src/mhitu.c uses breath and spit only when it is not next to you
function isRanged(attack: Attack): boolean {
  return attack.kind === "brea" || attack.kind === "spit";
}

// For these the dice set how long the effect lasts (make_blinded, drain_en)
const EFFECTS_WITHOUT_HP_LOSS = ["blnd", "dren", "halu", "curs", "conf"];

export function takesHpAdjacent(attack: Attack): boolean {
  if (!isActive(attack) || isRanged(attack) || !attack.dice) return false;
  // gazemu() only takes HP with fire
  if (attack.kind === "gaze") return attack.effect === "fire";
  return !EFFECTS_WITHOUT_HP_LOSS.includes(attack.effect);
}

export interface Damage {
  min: number;
  max: number;
  average: number;
}

export function averageRoll(dice: number, sides: number): number {
  return (dice * (sides + 1)) / 2;
}

/** HP lost in one turn next to it if every attack hits */
export function damagePerTurn(monster: Monster): Damage {
  const damage = { min: 0, max: 0, average: 0 };
  for (const { dice, sides } of monster.attacks.filter(takesHpAdjacent)) {
    damage.min += dice;
    damage.max += dice * sides;
    damage.average += averageRoll(dice, sides);
  }
  return damage;
}

/** Its weapon attack adds the weapon it is wielding */
export function isArmed(monster: Monster): boolean {
  return monster.attacks.some((attack) => attack.kind === "weap");
}

/** "2–12", with a "+" when a wielded weapon adds more */
export function damageText(monster: Monster): string {
  const damage = damagePerTurn(monster);
  const plus = isArmed(monster) ? "+" : "";
  if (!damage.max) return `0${plus}`;
  return (damage.min === damage.max ? String(damage.max) : `${damage.min}–${damage.max}`) + plus;
}

export function attacksFromAfar(monster: Monster): boolean {
  return monster.attacks.some((attack) => isRanged(attack) || attack.kind === "gaze");
}

/** noattacks() in src/mondata.c */
export function neverAttacks(monster: Monster): boolean {
  return monster.attacks.every((attack) => attack.kind === "none" || attack.kind === "boom");
}

/** The ranged attacks with dice, as text */
export function rangedAttackTexts(monster: Monster): string[] {
  return monster.attacks.filter((attack) => isRanged(attack) && attack.dice).map(attackText);
}

export type EffectIcon =
  | "mountain"
  | "biohazard"
  | "skull"
  | "virus"
  | "bone"
  | "ripple"
  | "atom-2"
  | "arrow-big-down-lines"
  | "brain"
  | "diamond-off"
  | "dna"
  | "moon"
  | "masks-theater"
  | "flask"
  | "clock-pause"
  | "zzz"
  | "pacman"
  | "hand-grab"
  | "stars"
  | "spiral"
  | "eye-off"
  | "snail"
  | "mood-crazy-happy"
  | "shoe-off"
  | "transfer"
  | "bolt-off"
  | "tools-kitchen-2"
  | "backpack-off"
  | "shirt-off"
  | "droplet-half"
  | "droplets"
  | "leaf-off"
  | "flame"
  | "snowflake"
  | "bolt"
  | "droplet"
  | "meteor"
  | "wind"
  | "bomb"
  | "wand"
  | "lifebuoy"
  | "sword-off"
  | "target-arrow"
  | "feather"
  | "wall"
  | "arrows-random"
  | "magnet"
  | "transform"
  | "paw"
  | "spy"
  | "heart-plus"
  | "radioactive"
  | "radioactive-off"
  | "backpack"
  | "swimming"
  | "arrows-exchange";

/** A fact about a monster drawn as an icon at the top of its card */
export interface SpecialAttribute {
  label: string;
  icon: EffectIcon;
  color: string;
  /** The attack effects (AD_) that earn it */
  effects?: string[];
  /** The attack kinds (AT_) that earn it */
  kinds?: string[];
  /** Attack kinds that never earn it */
  exceptKinds?: string[];
  tip: string;
  /** The tip where there is less room */
  shortTip?: string;
}

// Most severe first
const ATTACK_EFFECT_LIST: SpecialAttribute[] = [
  { label: "stoning", icon: "mountain", color: "red", effects: ["ston"], tip: "Turns you to stone." },
  { label: "slime", icon: "biohazard", color: "red", effects: ["slim"], tip: "Turns you into green slime." },
  { label: "death", icon: "skull", color: "red", effects: ["deth"], tip: "Its touch can kill you outright." },
  { label: "disease", icon: "virus", color: "red", effects: ["dise", "pest"], tip: "Makes you ill. The illness kills you unless you cure it." },
  { label: "digests", icon: "bone", color: "red", effects: ["dgst"], tip: "Swallows you. You die if it finishes digesting you." },
  { label: "drowns", icon: "ripple", color: "red", effects: ["wrap"], exceptKinds: ["engl"], tip: "Wraps around you. If it is in water, it can drown you." },
  {
    label: "disintegrates",
    icon: "atom-2",
    color: "red",
    effects: ["disn"],
    tip: "Disintegrates your shield, or your body armor if you have no shield. With neither, it kills you. Disintegration resistance stops it.",
    shortTip: "Destroys your shield or body armor. With neither, it kills you.",
  },
  { label: "drains levels", icon: "arrow-big-down-lines", color: "magenta", effects: ["drli"], tip: "Takes away experience levels." },
  {
    label: "eats brain",
    icon: "brain",
    color: "magenta",
    effects: ["drin"],
    tip: "Lowers Intelligence. It can also make you forget spells and lose weapon skill. At minimum Intelligence, it kills you.",
    shortTip: "Lowers Intelligence. At minimum Intelligence, it kills you.",
  },
  { label: "disenchants", icon: "diamond-off", color: "magenta", effects: ["ench"], tip: "Lowers the enchantment of your armor or a ring." },
  { label: "steals intrinsic", icon: "dna", color: "magenta", effects: ["curs"], tip: "At night, can take away an intrinsic such as a resistance." },
  { label: "lycanthropy", icon: "moon", color: "magenta", effects: ["were"], tip: "Gives you lycanthropy." },
  { label: "polymorphs", icon: "masks-theater", color: "magenta", effects: ["poly"], tip: "Polymorphs you." },
  {
    label: "poison",
    icon: "flask",
    color: "green",
    effects: ["drst", "drdx", "drco"],
    tip: "Poison lowers a stat or takes extra HP. Rarely, it kills outright. Poison resistance stops it.",
    shortTip: "Lowers a stat or takes extra HP. Poison resistance stops it.",
  },
  { label: "paralysis", icon: "clock-pause", color: "yellow", effects: ["plys"], tip: "Paralyzes you. Free action stops it." },
  { label: "sleep", icon: "zzz", color: "yellow", effects: ["slee"], tip: "Puts you to sleep. Sleep resistance stops it." },
  { label: "engulfs", icon: "pacman", color: "yellow", kinds: ["engl"], tip: "Swallows you. You stay inside until you kill it or it lets you out." },
  { label: "grabs", icon: "hand-grab", color: "yellow", effects: ["stck"], kinds: ["hugs"], tip: "Holds you. You cannot move away until it lets go." },
  { label: "stuns", icon: "stars", color: "yellow", effects: ["stun"], tip: "Stuns you. While stunned, you move in random directions." },
  { label: "confuses", icon: "spiral", color: "yellow", effects: ["conf"], tip: "Confuses you. A confusing gaze does nothing while you are blind." },
  { label: "blinds", icon: "eye-off", color: "yellow", effects: ["blnd"], tip: "Blinds you. A blindfold or towel over your eyes stops it." },
  { label: "slows", icon: "snail", color: "yellow", effects: ["slow"], tip: "Can take away intrinsic speed." },
  { label: "hallucination", icon: "mood-crazy-happy", color: "yellow", effects: ["halu"], tip: "Makes you hallucinate." },
  { label: "wounds legs", icon: "shoe-off", color: "yellow", effects: ["legs"], tip: "Wounds your legs. Wounded legs stop you kicking and lower how much you can carry." },
  { label: "teleports you", icon: "transfer", color: "yellow", effects: ["tlpt"], tip: "Teleports you somewhere else on the level." },
  { label: "drains energy", icon: "bolt-off", color: "yellow", effects: ["dren"], tip: "Takes away energy, the points your spells use." },
  { label: "hunger", icon: "tools-kitchen-2", color: "yellow", effects: ["famn"], tip: "Makes you much hungrier." },
  { label: "steals", icon: "backpack-off", color: "cyan", effects: ["sgld", "sitm", "sedu", "samu"], tip: "Steals from you." },
  { label: "seduces", icon: "shirt-off", color: "cyan", effects: ["ssex"], tip: "Seduces you. It may talk you out of your armor." },
  { label: "rusts", icon: "droplet-half", color: "cyan", effects: ["rust"], tip: "Rusts your metal armor or weapon." },
  { label: "corrodes", icon: "droplets", color: "cyan", effects: ["corr"], tip: "Corrodes your armor or weapon." },
  { label: "rots", icon: "leaf-off", color: "cyan", effects: ["dcay"], tip: "Rots your leather or wooden armor." },
  { label: "fire", icon: "flame", color: "white", effects: ["fire"], tip: "Does fire damage and can burn scrolls, potions and spellbooks. Fire resistance stops the damage." },
  { label: "cold", icon: "snowflake", color: "white", effects: ["cold"], tip: "Does cold damage and can freeze and shatter potions. Cold resistance stops the damage." },
  { label: "shock", icon: "bolt", color: "white", effects: ["elec"], tip: "Does shock damage and can blow up rings and wands. Shock resistance stops the damage." },
  { label: "acid", icon: "droplet", color: "white", effects: ["acid"], tip: "Does acid damage on 33% of hits. Acid resistance stops it." },
  { label: "magic missile", icon: "meteor", color: "white", effects: ["magm"], tip: "Does magic missile damage. Magic resistance stops it." },
  { label: "breath", icon: "wind", color: "white", effects: ["rbre"], tip: "Breathes a random kind of dragon breath." },
  { label: "explodes", icon: "bomb", color: "white", kinds: ["boom"], tip: "Explodes when it dies. The blast hurts everything next to it." },
  { label: "spells", icon: "wand", color: "blue", effects: ["clrc", "spel"], tip: "Casts spells." },
  { label: "heals you", icon: "lifebuoy", color: "bright-green", effects: ["heal"], tip: "Heals you while you wield no weapon and wear no armor." },
];

function earns(attack: Attack, effect: SpecialAttribute): boolean {
  if (effect.exceptKinds?.includes(attack.kind)) return false;
  return !!effect.effects?.includes(attack.effect) || !!effect.kinds?.includes(attack.kind);
}

export interface MonsterEffect {
  effect: SpecialAttribute;
  /** Only happens when you hit it */
  passive: boolean;
}

/** The label of every effect an attack can have beyond damage, most severe first */
export function attackEffectLabels(): string[] {
  return ATTACK_EFFECT_LIST.map((effect) => effect.label);
}

export function hasAttackEffect(monster: Monster, label: string): boolean {
  return attackEffects(monster).some(({ effect }) => effect.label === label);
}

/** Attacks that come one after another and are the same, as one line of the card */
export interface AttackLine {
  attack: Attack;
  times: number;
}

function isSameAttack(a: Attack, b: Attack): boolean {
  return a.kind === b.kind && a.effect === b.effect && a.dice === b.dice && a.sides === b.sides;
}

export function attackLines(monster: Monster): AttackLine[] {
  const lines: AttackLine[] = [];
  for (const attack of monster.attacks) {
    const last = lines.at(-1);
    if (last && isSameAttack(last.attack, attack)) last.times += 1;
    else lines.push({ attack, times: 1 });
  }
  return lines;
}

function timesText(times: number): string {
  if (times === 1) return "";
  return times === 2 ? " (twice)" : ` (${times} times)`;
}

/** "Claw 1d4 (twice)", or "Touch" for an attack with no dice */
export function attackLineName({ attack, times }: AttackLine): string {
  const dice = attackDice(attack);
  return attackKind(attack) + (dice ? ` ${dice}` : "") + timesText(times);
}

/** What the attack does beyond its dice, as sentences */
export function attackNotes(attack: Attack): string[] {
  const notes = ATTACK_EFFECT_LIST.filter((effect) => earns(attack, effect)).map((effect) => effect.shortTip ?? effect.tip);
  if (attack.kind === "weap") notes.push("Adds the damage of the weapon it is wielding.");
  return notes;
}

/** The card's color for what the attack does beyond damage, or null for plain damage */
export function attackEffectColor(attack: Attack): string | null {
  const effect = ATTACK_EFFECT_LIST.find((listed) => earns(attack, listed));
  return effect ? effect.color : null;
}

/** What its attacks do beyond damage */
export function attackEffects(monster: Monster): MonsterEffect[] {
  const found: MonsterEffect[] = [];
  for (const effect of ATTACK_EFFECT_LIST) {
    const attacks = monster.attacks.filter((attack) => earns(attack, effect));
    if (attacks.length) found.push({ effect, passive: attacks.every((attack) => attack.kind === "none") });
  }
  return found;
}
