// The shapes of the generated JSON in src/data/generated

export type ItemClass = "weapon" | "armor" | "ring" | "amulet" | "tool" | "food" | "potion" | "scroll" | "spellbook" | "wand" | "gem";
export type ObjectClass = ItemClass | "coin" | "rock" | "ball" | "chain" | "venom";

/** One entry of include/objects.h */
export interface GameObject {
  class: ObjectClass;
  /** The C name, such as SCR_MAIL */
  id: string;
  name: string | null;
  /** How it looks before it is identified */
  look: string | null;
  /** The type is known without identifying it */
  nameKnown?: boolean;
  /** Several of it merge into one stack */
  stacks?: boolean;
  magic?: boolean;
  unique?: boolean;
  material?: string;
  probability: number;
  /** Turns to eat it or to put it on */
  delay?: number;
  weight: number;
  /** The base price */
  cost: number;
  smallDamage?: number;
  largeDamage?: number;
  nutrition?: number;
  twoHanded?: boolean;
  toHit?: number;
  skill?: string;
  ac?: number;
  magicCancellation?: number;
  slot?: string;
  /** It holds charges or an enchantment */
  charged?: boolean;
  /** On the Mohs scale */
  hardness?: number;
  /** A tool that is wielded as a weapon */
  weaponTool?: boolean;
  school?: string;
  level?: number;
  /** How a wand or spell is aimed: nodir, immediate or ray */
  direction?: string;
  /** The property it gives while worn */
  power?: string;
  /** A spare scroll or wand look with no type behind it */
  extraLabel?: boolean;
  /** The group its look is shuffled within */
  shuffleGroup?: string;
  tile: number;
}

/** One attack of a monster. kind and effect are the source's AT_ and AD_ names without the prefix. */
export interface Attack {
  kind: string;
  effect: string;
  dice: number;
  sides: number;
}

/** One entry of include/monsters.h */
export interface Monster {
  id: string;
  name: string;
  male?: string;
  female?: string;
  symbol: string;
  /** What the game calls the symbol's class, such as "dog or other canine" */
  kind: string;
  level: number;
  speed: number;
  ac: number;
  /** Percent */
  magicResistance: number;
  alignment: number | "unaligned";
  /** 0 to 5: how often it is created at random */
  frequency: number;
  /** The G_ flags */
  generationFlags: string[];
  attacks: Attack[];
  weight: number;
  nutrition: number;
  size: string;
  resists: string[];
  conveys: string[];
  /** The M1_, M2_ and M3_ flags */
  flags: string[];
  difficulty: number;
  color: string;
  /** The male tile. The female tile is the next one in the sheet. */
  tile: number;
}

export interface Intrinsic {
  level: number;
  what: string;
  /** What the game prints when you gain it, or null when you start with it */
  message: string | null;
}

export interface KitItem {
  name: string;
  /** The object's id, or null for a random item of a class */
  id: string | null;
  quantity: number | string;
  /** The enchantment of a weapon or a piece of armor, when fixed */
  enchantment: number | null;
  blessed: boolean;
}

/** What a quest level's Lua file places at fixed squares of its map */
export interface QuestLevel {
  /** "none", "leftRight", or null when the game may flip it both ways */
  flips: "none" | "leftRight" | null;
  features: [kind: "stairsUp" | "stairsDown" | "altar" | "fountain" | "portal", x: number, y: number][];
  /** Doors cut into the map's walls */
  cutDoors: [x: number, y: number][];
  leader: [x: number, y: number] | null;
  nemesis: [x: number, y: number] | null;
}

/** One entry of roles[] in src/role.c */
export interface Role {
  name: string;
  female: string | null;
  /** The three-letter code, such as Val */
  code: string;
  /** The name of the monster a hero of this role is, such as cave dweller */
  monster: string;
  ranks: { title: string; femaleTitle: string | null }[];
  gods: { alignment: string; name: string | null; goddess: boolean }[];
  races: string[];
  alignments: string[];
  pet: string | null;
  quest: {
    home: string;
    goal: string;
    leader: string;
    guardian: string;
    nemesis: string;
    enemies: string[];
    enemyKinds: string[];
    artifact: string;
  };
  /** Before the race's bonus */
  startingHp: number;
  spell: { base: number; heal: number; shield: number; armor: number; stat: string; special: string; specialBonus: number };
  /** One starting kit, or the kits one is picked from */
  kits: KitItem[][];
  skills: { skill: string; highest: string }[];
  intrinsics: Intrinsic[];
}

/** One entry of include/artilist.h */
export interface Artifact {
  /** The C name, such as ART_MAGICBANE */
  id: string;
  name: string;
  /** The id of the object it is made from */
  baseItemId: string;
  alignment: "lawful" | "neutral" | "chaotic" | null;
  /** The three-letter code of the role it is tied to */
  role: string | null;
  race: string | null;
  quest: boolean;
  /** The SPFX_ flags it has while wielded or worn */
  flags: string[];
}

export type OptionSection = "General" | "Behavior" | "Map" | "Status" | "Advanced";
/** Where the game lets an option be set: the system's file, a config file, there or the options menu, debug mode, or nowhere by this name */
export type OptionSetIn = "sysconf" | "config" | "game" | "wizard" | "hidden";

/** One entry of include/optlist.h */
export interface GameOption {
  name: string;
  /** A prefix stands for a family of option names. A statement is set by its own kind of config file line. */
  kind: "boolean" | "compound" | "prefix" | "statement";
  /** The part of the game's options menu it is listed in. Advanced ones are only in the full menu. */
  section: OptionSection;
  setIn: OptionSetIn;
  /** A boolean's value when nothing sets it. Left out when it differs from one interface to the next. */
  on?: boolean;
  alias?: string;
  /** The line the game's options menu shows */
  description?: string;
  /** The first paragraph of the Guidebook's entry */
  guidebook?: string;
  /** The word a status condition's option puts on the status line */
  statusWord?: string;
}

/** A kind of config file line, from src/cfgfiles.c config_line_stmt[] */
export interface ConfigStatement {
  name: string;
  /** How many letters of the name the game needs to tell it from the others */
  minLength: number;
  /** The statement whose handler this one shares */
  sameAs?: string;
  /** The first paragraph of the Guidebook's entry */
  guidebook?: string;
}

/** Where dat/dungeon.lua puts a special level or the entrance to a branch */
export interface DungeonPlacement {
  name: string;
  /** A level of the dungeon counted from the top, or from the bottom when negative. Added to chainedTo's level when that is set. */
  base: number;
  /** How many levels in a row it can land on, starting at base. 0 leaves the one level. */
  range: number;
  /** The special level of the same dungeon that base counts from */
  chainedTo: string | null;
}

export interface DungeonLevel extends DungeonPlacement {
  /** The percentage of games that have it */
  chance: number;
}

export interface DungeonBranch extends DungeonPlacement {
  /** The way the entrance leads */
  direction: "up" | "down";
  portal: boolean;
}

/** One entry of dat/dungeon.lua */
export interface Dungeon {
  name: string;
  /** The fewest levels it has */
  base: number;
  /** How many level counts it can have, starting at base. 0 leaves the one count. */
  range: number;
  /** The level a branch into it arrives on: 0 for the top, negative counted from the bottom */
  entry: number;
  levels: DungeonLevel[];
  branches: DungeonBranch[];
}

/** Where a monster or an object is declared and described */
export interface EntrySource {
  /** The line of the entry in objects.h or monsters.h */
  line?: number;
  /** The wiki page with the entry's name, when there is one */
  wiki?: string;
}

/** source-links.json: what a Sources reference links to */
export interface SourceLinks {
  repo: string;
  commit: string;
  wiki: string;
  /** The line each code reference points at */
  code: Record<string, number>;
  monsters: Record<string, EntrySource>;
  objects: Record<string, EntrySource>;
}
