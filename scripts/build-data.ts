// Reads the NetHack source and writes the JSON files in src/data/generated.
// Run: node scripts/build-data.ts [path/to/nethack-git]
import { resolve } from "node:path";
import { checkRelease, linePerEntry, linePerItem, NETHACK_DIRECTORY, readSourceFile, runGit, writeGeneratedFile } from "./source-files.ts";
import type { JsonEntry } from "./source-files.ts";
import type { Artifact, Attack, ConfigStatement, Dungeon, DungeonBranch, DungeonLevel, DungeonPlacement, GameObject, GameOption, Intrinsic, KitItem, Monster, ObjectClass, OptionSection, OptionSetIn, QuestLevel, Role } from "../src/data/game-data.ts";

// ---------------------------------------------------------------- C text --

interface FileLine {
  /** A line of code, or what follows the # of a preprocessor line with its continuation lines joined on */
  text: string;
  isDirective: boolean;
  /** Inside an "#if 0" block */
  disabled: boolean;
}

interface MacroCall {
  macro: string;
  args: string[];
}

/** The arguments of a macro call, keyed by the macro's parameter names */
type NamedArguments = Record<string, string>;

function stripComments(code: string): string {
  return code.replace(/\/\*.*?\*\//gs, " ");
}

/** The lines of a C file without its comments. Only "#if 0" turns code off. Both sides of an #else stay. */
function fileLines(code: string): FileLine[] {
  const physicalLines = stripComments(code).split("\n");
  const lines: FileLine[] = [];
  // One entry per open #if, true for an "#if 0"
  const openIfs: boolean[] = [];
  let index = 0;
  while (index < physicalLines.length) {
    const line = physicalLines[index];
    index += 1;
    let joined = line.trim();
    if (!joined.startsWith("#")) {
      lines.push({ text: line, isDirective: false, disabled: openIfs.includes(true) });
      continue;
    }
    while (joined.endsWith("\\") && index < physicalLines.length) {
      joined = joined.slice(0, -1) + " " + physicalLines[index].trim();
      index += 1;
    }
    const directive = joined.slice(1).trim();
    if (/^if\s+0\b/.test(directive)) openIfs.push(true);
    else if (/^(if|ifdef|ifndef)\b/.test(directive)) openIfs.push(false);
    else if (directive.startsWith("endif")) openIfs.pop();
    lines.push({ text: directive, isDirective: true, disabled: openIfs.includes(true) });
  }
  return lines;
}

/** A C file's code: no comments, no preprocessor lines, nothing from an "#if 0" block */
function codeOf(code: string): string {
  const kept = fileLines(code).filter((line) => !line.isDirective && !line.disabled);
  return kept.map((line) => line.text).join("\n");
}

function defines(code: string): string[] {
  const kept = fileLines(code).filter((line) => line.isDirective && !line.disabled && line.text.startsWith("define"));
  return kept.map((line) => line.text);
}

/** The parameter names of each macro that takes arguments */
function macroParameters(code: string): Map<string, string[]> {
  const parameters = new Map<string, string[]>();
  for (const define of defines(code)) {
    const match = /^define\s+(\w+)\(([^)]*)\)/.exec(define);
    if (!match) continue;
    const names = match[2].split(",").map((parameter) => parameter.trim());
    parameters.set(match[1], names);
  }
  return parameters;
}

/** What each macro without arguments stands for */
function macroReplacements(code: string): Map<string, string> {
  const replacements = new Map<string, string>();
  for (const define of defines(code)) {
    const match = /^define\s+(\w+)\s+(.+)/.exec(define);
    if (match) replacements.set(match[1], match[2].trim());
  }
  return replacements;
}

/** Splits at the commas that are outside every bracket and string */
function splitArguments(text: string): string[] {
  const args: string[] = [];
  let depth = 0;
  let current = "";
  let inString = false;
  let escaped = false;
  for (const character of text) {
    if (inString) {
      current += character;
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === '"') inString = false;
    } else if (character === '"') {
      inString = true;
      current += character;
    } else if ("([{".includes(character)) {
      depth += 1;
      current += character;
    } else if (")]}".includes(character)) {
      depth -= 1;
      current += character;
    } else if (character === "," && depth === 0) {
      args.push(current.trim());
      current = "";
    } else {
      current += character;
    }
  }
  const last = current.trim();
  if (last) args.push(last);
  return args;
}

/** The index just past the parenthesis that closes the one before start */
function callEnd(text: string, start: number): number {
  let depth = 1;
  let index = start;
  let inString = false;
  while (depth > 0 && index < text.length) {
    const character = text[index];
    if (inString) {
      if (character === "\\") index += 1;
      else if (character === '"') inString = false;
    } else if (character === '"') inString = true;
    else if (character === "(") depth += 1;
    else if (character === ")") depth -= 1;
    index += 1;
  }
  return index;
}

/** Every call of one of the macros that is not inside another of those calls */
function findCalls(text: string, macros: string[]): MacroCall[] {
  const longestFirst = [...macros].sort((first, second) => second.length - first.length);
  const callStart = new RegExp(`\\b(${longestFirst.join("|")})\\s*\\(`, "g");
  const calls: MacroCall[] = [];
  for (;;) {
    const match = callStart.exec(text);
    if (match === null) return calls;
    const start = callStart.lastIndex;
    const end = callEnd(text, start);
    const inside = text.slice(start, end - 1);
    calls.push({ macro: match[1], args: splitArguments(inside) });
    callStart.lastIndex = end;
  }
}

/** The arguments of the macro call the token consists of, or null when it is not a call of that macro */
function wrappedArguments(token: string, macro: string): string[] | null {
  const call = new RegExp(`^\\(?\\s*${macro}\\s*\\((.*)\\)\\s*\\)?$`, "s");
  const match = call.exec(token.trim());
  return match ? splitArguments(match[1]) : null;
}

function namedArguments(parameters: string[], args: string[]): NamedArguments {
  const named: NamedArguments = {};
  const count = Math.min(parameters.length, args.length);
  for (let index = 0; index < count; index += 1) named[parameters[index]] = args[index];
  return named;
}

/** The text of a C string with adjacent literals joined, or null when the token holds no string */
function cString(token: string): string | null {
  const trimmed = token.trim();
  if (["NoDes", "(char *) 0", "0"].includes(trimmed)) return null;
  const literals = [...trimmed.matchAll(/"((?:[^"\\]|\\.)*)"/g)];
  if (literals.length === 0) return null;
  return literals.map((literal) => literal[1]).join("");
}

function isWholeNumber(token: string): boolean {
  // A number with a leading zero is octal in C
  return /^[+-]?(0|[1-9]\d*)$/.test(token.trim());
}

function wholeNumber(token: string): number {
  if (!isWholeNumber(token)) throw new Error(`not a whole number: ${token}`);
  return Number(token.trim());
}

function isSet(token: string): boolean {
  return wholeNumber(token) !== 0;
}

function required<Value>(value: Value | null | undefined, what: string): Value {
  if (value === null || value === undefined) throw new Error(`the source gives no ${what}`);
  return value;
}

function requiredString(token: string, what: string): string {
  const text = cString(token);
  return required(text, what);
}

/** CLR_BRIGHT_BLUE becomes "bright blue" */
function plainWords(token: string): string {
  return token.trim().toLowerCase().replaceAll("clr_", "").replaceAll("hi_", "").replaceAll("_", " ");
}

/** P_BOW and -P_BOW both become "bow". Ammunition and missiles have a negative skill (is_ammo() in include/obj.h). */
function skillName(token: string): string {
  const words = plainWords(token).replace("p ", "");
  return words.startsWith("-") ? words.slice(1) : words;
}

// ---------------------------------------------------------------- objects --

/** An object's shuffle group and tile depend on the objects around it */
type ObjectEntry = Omit<GameObject, "shuffleGroup" | "tile">;

type MacroFields = Omit<ObjectEntry, "class" | "id" | "name">;

interface ObjectTile {
  number: number;
  look: string | null;
  name: string;
}

const CLASS_OF: Record<string, ObjectClass> = {
  WEAPON: "weapon", PROJECTILE: "weapon", BOW: "weapon", ARMOR: "armor", HELM: "armor", CLOAK: "armor", SHIELD: "armor",
  GLOVES: "armor", BOOTS: "armor", DRGN_ARMR: "armor", RING: "ring", AMULET: "amulet", TOOL: "tool", CONTAINER: "tool",
  EYEWEAR: "tool", WEPTOOL: "tool", FOOD: "food", POTION: "potion", SCROLL: "scroll", XTRA_SCROLL_LABEL: "scroll",
  SPELL: "spellbook", WAND: "wand", COIN: "coin", GEM: "gem", ROCK: "gem",
};

const SYMBOL_CLASS: Record<string, ObjectClass> = {
  WEAPON_CLASS: "weapon", ARMOR_CLASS: "armor", RING_CLASS: "ring", AMULET_CLASS: "amulet", TOOL_CLASS: "tool",
  FOOD_CLASS: "food", POTION_CLASS: "potion", SCROLL_CLASS: "scroll", SPBOOK_CLASS: "spellbook", WAND_CLASS: "wand",
  COIN_CLASS: "coin", GEM_CLASS: "gem", ROCK_CLASS: "rock", BALL_CLASS: "ball", CHAIN_CLASS: "chain", VENOM_CLASS: "venom",
};

const SLOT: Record<string, string> = {
  HELM: "helmet", CLOAK: "cloak", SHIELD: "shield", GLOVES: "gloves", BOOTS: "boots", DRGN_ARMR: "body", ARM_SUIT: "body",
  ARM_SHIELD: "shield", ARM_HELM: "helmet", ARM_GLOVES: "gloves", ARM_BOOTS: "boots", ARM_CLOAK: "cloak", ARM_SHIRT: "shirt",
};

// The first and last armor of each run whose looks are shuffled among themselves (src/o_init.c)
const ARMOR_SHUFFLE = [
  ["HELMET", "HELM_OF_TELEPATHY"],
  ["LEATHER_GLOVES", "GAUNTLETS_OF_DEXTERITY"],
  ["CLOAK_OF_PROTECTION", "CLOAK_OF_DISPLACEMENT"],
  ["SPEED_BOOTS", "LEVITATION_BOOTS"],
];

/** An entry written with OBJECT() itself, or null for one the site leaves out */
function plainObject(args: string[]): ObjectEntry | null {
  const [
    objToken, bitsToken, , classToken, probability, delay, weight, cost,
    smallDamage, largeDamage, , , nutrition, , id,
  ] = args;
  const names = wrappedArguments(objToken, "OBJ");
  const bits = wrappedArguments(bitsToken, "BITS");
  if (names === null || bits === null) return null;
  const classSymbol = classToken.trim();
  const name = cString(names[0]);
  const look = cString(names[1]);
  if (classSymbol === "ILLOBJ_CLASS" || (name === null && look === null)) return null;
  const objectClass = SYMBOL_CLASS[classSymbol];
  // BITS(nmkn,mrg,uskn,ctnr,mgc,chrg,uniq,nwsh,big,tuf,dir,sub,mtrl) in include/objects.h
  const [nameKnown, stacks, , , magic, , unique, , , , , , material] = bits;
  return {
    class: required(objectClass, `class for ${classSymbol}`),
    id: id.trim(),
    name,
    look,
    nameKnown: isSet(nameKnown),
    stacks: isSet(stacks),
    magic: isSet(magic),
    unique: isSet(unique),
    material: plainWords(material),
    probability: wholeNumber(probability),
    delay: wholeNumber(delay),
    weight: wholeNumber(weight),
    cost: wholeNumber(cost),
    smallDamage: wholeNumber(smallDamage),
    largeDamage: wholeNumber(largeDamage),
    nutrition: wholeNumber(nutrition),
  };
}

/** A scroll look with no scroll type behind it */
function spareScrollLabel(args: string[]): ObjectEntry {
  const [label, id] = args;
  return {
    class: "scroll", id: id.trim(), name: null, look: cString(label), magic: true, probability: 0, weight: 5, cost: 100,
    extraLabel: true,
  };
}

/** The armor macros of include/objects.h store 10 - ac as the armor bonus */
function armorBonus(ac: string): number {
  return 10 - wholeNumber(ac);
}

function armorSlot(macro: string, args: NamedArguments): string {
  const macroSlot = SLOT[macro];
  if (macroSlot) return macroSlot;
  const subclass = args.sub.trim();
  return SLOT[subclass] ?? subclass;
}

const POWER: Record<string, string> = {
  FIRE_RES: "fire resistance", COLD_RES: "cold resistance", SLEEP_RES: "sleep resistance", SHOCK_RES: "shock resistance",
  POISON_RES: "poison resistance", ACID_RES: "acid resistance", DISINT_RES: "disintegration resistance", DRAIN_RES: "drain resistance",
  ANTIMAGIC: "magic resistance", REFLECTING: "reflection", TELEPAT: "telepathy", TELEPORT: "teleportitis", SEE_INVIS: "see invisible",
  FAST: "speed", DISPLACED: "displacement", INVIS: "invisibility", LIFESAVED: "life saving", FUMBLING: "fumbling",
  PROT_FROM_SHAPE_CHANGERS: "protection from shape changers",
  WWALKING: "water walking", FIXED_ABIL: "sustain ability", CLAIRVOYANT: "clairvoyance", ADORNED: "adornment",
  STRANGLED: "strangulation", SLEEPY: "restful sleep",
};

/** The property an object gives while worn: the power argument of its macro in include/objects.h */
function powerName(token: string | undefined): string | undefined {
  const power = (token ?? "0").trim();
  if (power === "0") return undefined;
  return POWER[power] ?? plainWords(power);
}

function macroFields(macro: string, args: NamedArguments): MacroFields {
  switch (macro) {
    case "WEAPON":
      return {
        look: cString(args.desc), nameKnown: isSet(args.kn), stacks: isSet(args.mg), twoHanded: isSet(args.bi),
        probability: wholeNumber(args.prob),
        weight: wholeNumber(args.wt), cost: wholeNumber(args.cost), smallDamage: wholeNumber(args.sdam),
        largeDamage: wholeNumber(args.ldam), toHit: wholeNumber(args.hitbon), skill: skillName(args.sub),
        material: plainWords(args.metal),
      };
    case "PROJECTILE":
      return {
        look: cString(args.desc), nameKnown: isSet(args.kn), stacks: true, probability: wholeNumber(args.prob), weight: wholeNumber(args.wt),
        cost: wholeNumber(args.cost), smallDamage: wholeNumber(args.sdam), largeDamage: wholeNumber(args.ldam),
        toHit: wholeNumber(args.hitbon), skill: skillName(args.sub), material: plainWords(args.metal),
      };
    case "BOW":
      return {
        look: cString(args.desc), nameKnown: isSet(args.kn), probability: wholeNumber(args.prob), weight: wholeNumber(args.wt),
        cost: wholeNumber(args.cost), smallDamage: 2, largeDamage: 2, toHit: wholeNumber(args.hitbon),
        skill: skillName(args.sub), material: plainWords(args.metal),
      };
    case "DRGN_ARMR":
      return {
        look: null, nameKnown: true, magic: isSet(args.mgc), probability: 0, delay: 5, weight: 40,
        cost: wholeNumber(args.cost), ac: armorBonus(args.ac), magicCancellation: 0, slot: "body", material: "dragon hide",
        power: powerName(args.power),
      };
    case "ARMOR":
    case "HELM":
    case "CLOAK":
    case "SHIELD":
    case "GLOVES":
    case "BOOTS":
      return {
        look: cString(args.desc), nameKnown: isSet(args.kn), magic: isSet(args.mgc), probability: wholeNumber(args.prob),
        delay: wholeNumber(args.delay), weight: wholeNumber(args.wt), cost: wholeNumber(args.cost), ac: armorBonus(args.ac),
        magicCancellation: wholeNumber(args.can), slot: armorSlot(macro, args), material: plainWords(args.metal),
        power: powerName(args.power ?? args.pow),
      };
    case "RING":
      return {
        look: cString(args.stone), magic: isSet(args.mgc), charged: isSet(args.spec), probability: 1, weight: 3,
        cost: wholeNumber(args.cost), hardness: wholeNumber(args.mohs), material: plainWords(args.metal),
        power: powerName(args.power),
      };
    case "AMULET":
      return {
        look: cString(args.desc), magic: true, probability: wholeNumber(args.prob), weight: 20, cost: 150, material: "iron",
        power: powerName(args.power),
      };
    case "TOOL":
    case "CONTAINER":
      return {
        look: cString(args.desc), nameKnown: isSet(args.kn), stacks: isSet(args.mrg ?? "0"), magic: isSet(args.mgc),
        charged: isSet(args.chg), probability: wholeNumber(args.prob), weight: wholeNumber(args.wt),
        cost: wholeNumber(args.cost), material: plainWords(args.mat),
      };
    case "EYEWEAR":
      return {
        look: cString(args.desc), nameKnown: isSet(args.kn), probability: wholeNumber(args.prob), weight: wholeNumber(args.wt),
        cost: wholeNumber(args.cost), material: plainWords(args.mat),
      };
    case "WEPTOOL":
      return {
        look: cString(args.desc), nameKnown: isSet(args.kn), magic: isSet(args.mgc), twoHanded: isSet(args.bi),
        probability: wholeNumber(args.prob), weight: wholeNumber(args.wt), cost: wholeNumber(args.cost),
        smallDamage: wholeNumber(args.sdam), largeDamage: wholeNumber(args.ldam),
        // The source passes a strike mode where the weapon macros pass a to-hit bonus
        toHit: isWholeNumber(args.hitbon) ? wholeNumber(args.hitbon) : 0,
        skill: skillName(args.sub), material: plainWords(args.mat), weaponTool: true,
      };
    case "FOOD": {
      const nutrition = wholeNumber(args.nutrition);
      return {
        look: null, nameKnown: true, stacks: true, probability: wholeNumber(args.prob), delay: wholeNumber(args.delay),
        weight: wholeNumber(args.wt), nutrition, cost: Math.floor(nutrition / 20) + 5, material: plainWords(args.tin),
      };
    }
    case "POTION":
      return {
        look: cString(args.desc), stacks: true, magic: isSet(args.mgc), probability: wholeNumber(args.prob), weight: 20,
        cost: wholeNumber(args.cost),
      };
    case "SCROLL":
      return {
        look: cString(args.text), stacks: true, magic: isSet(args.mgc), probability: wholeNumber(args.prob), weight: 5,
        cost: wholeNumber(args.cost),
      };
    case "SPELL": {
      const level = wholeNumber(args.level);
      return {
        look: cString(args.desc), magic: isSet(args.mgc), school: skillName(args.sub).replaceAll(" spell", ""),
        probability: wholeNumber(args.prob), delay: wholeNumber(args.delay), level, direction: plainWords(args.dir),
        weight: 50, cost: level * 100,
      };
    }
    case "WAND":
      return {
        look: cString(args.typ), magic: isSet(args.mgc), probability: wholeNumber(args.prob), weight: 7,
        cost: wholeNumber(args.cost), direction: plainWords(args.dir), material: plainWords(args.metal),
        // A wand look with no wand type behind it
        extraLabel: cString(args.name) === null,
      };
    case "COIN":
      return {
        look: null, nameKnown: true, stacks: true, probability: wholeNumber(args.prob), weight: 1,
        cost: wholeNumber(args.worth),
      };
    case "GEM":
      return {
        look: cString(args.desc), stacks: true, probability: wholeNumber(args.prob), weight: wholeNumber(args.wt),
        cost: wholeNumber(args.gval), hardness: wholeNumber(args.mohs), material: plainWords(args.glass),
      };
    case "ROCK":
      return {
        look: cString(args.desc), nameKnown: isSet(args.kn), stacks: true, magic: isSet(args.mgc), probability: wholeNumber(args.prob),
        weight: wholeNumber(args.wt), cost: wholeNumber(args.gval), hardness: wholeNumber(args.mohs),
        material: plainWords(args.glass),
      };
    default:
      throw new Error(`no fields for the macro ${macro}`);
  }
}

function macroObject(macro: string, args: NamedArguments): ObjectEntry {
  const id = (args.sn || args.snam).trim();
  return { class: CLASS_OF[macro], id, name: cString(args.name), ...macroFields(macro, args) };
}

function objectEntries(nethackDirectory: string): ObjectEntry[] {
  const header = readSourceFile(nethackDirectory, "include/objects.h");
  const parameters = macroParameters(header);
  const macros = [...Object.keys(CLASS_OF), "OBJECT"];
  const entries: ObjectEntry[] = [];
  const code = codeOf(header);
  for (const call of findCalls(code, macros)) {
    if (call.macro === "OBJECT") {
      const objectEntry = plainObject(call.args);
      if (objectEntry) entries.push(objectEntry);
    } else if (call.macro === "XTRA_SCROLL_LABEL") {
      entries.push(spareScrollLabel(call.args));
    } else {
      const macroParameterNames = parameters.get(call.macro)!;
      const args = namedArguments(macroParameterNames, call.args);
      entries.push(macroObject(call.macro, args));
    }
  }
  return entries;
}

function lastIndexOfObject(entries: ObjectEntry[], id: string): number {
  const index = entries.findLastIndex((objectEntry) => objectEntry.id === id);
  if (index === -1) throw new Error(`no object ${id}`);
  return index;
}

/** Whether the object's look is one of the randomized looks of its class */
function hasShuffledLook(objectEntry: ObjectEntry): boolean {
  const objectClass = objectEntry.class;
  if (objectClass === "ring" || objectClass === "wand") return true;
  if (objectClass === "potion") return objectEntry.id !== "POT_WATER";
  if (["amulet", "scroll", "spellbook"].includes(objectClass)) return objectEntry.magic === true && !objectEntry.unique;
  return false;
}

/** The group each object's look is shuffled within, or undefined for a look that never changes */
function shuffleGroups(entries: ObjectEntry[]): (string | undefined)[] {
  const groups: (string | undefined)[] = entries.map((objectEntry) => (hasShuffledLook(objectEntry) ? objectEntry.class : undefined));
  for (const [first, last] of ARMOR_SHUFFLE) {
    const firstIndex = lastIndexOfObject(entries, first);
    const lastIndex = lastIndexOfObject(entries, last);
    for (let index = firstIndex; index <= lastIndex; index += 1) groups[index] = entries[index].slot;
  }
  return groups;
}

/** The tiles of win/share/objects.txt, each headed "# tile 19 (runed arrow / elven arrow)" or "# tile 21 (silver arrow)" */
function objectTiles(nethackDirectory: string): ObjectTile[] {
  const tileList = readSourceFile(nethackDirectory, "win/share/objects.txt");
  const headings = [...tileList.matchAll(/^# tile (\d+) \((.*?)\)$/gm)];
  return headings.map((heading) => {
    const label = heading[2];
    const divider = label.indexOf(" / ");
    const look = divider === -1 ? null : label.slice(0, divider);
    const name = divider === -1 ? label : label.slice(divider + 3);
    return { number: Number(heading[1]), look, name };
  });
}

function monsterTileCount(nethackDirectory: string): number {
  const tileList = readSourceFile(nethackDirectory, "win/share/monsters.txt");
  const headings = tileList.match(/^# tile \d+ /gm) ?? [];
  return headings.length;
}

function tileShowsObject(tile: ObjectTile, objectEntry: ObjectEntry): boolean {
  const name = objectEntry.name;
  const look = objectEntry.look;
  if (!name) return look === tile.look || look === tile.name;
  return tile.name === name && (tile.look === null || look === null || tile.look === look);
}

/**
 * The index of each object's tile in a tile2bmp sheet.
 * The tile list is in objects.h order. It starts with a tile per class and has tiles for objects the build leaves out.
 */
function objectTileNumbers(entries: ObjectEntry[], nethackDirectory: string): number[] {
  const tiles = objectTiles(nethackDirectory);
  // The sheet has every monster tile first, then the objects
  const firstObjectTile = monsterTileCount(nethackDirectory);
  const numbers: number[] = [];
  let tileIndex = 0;
  for (const objectEntry of entries) {
    while (tileIndex < tiles.length && !tileShowsObject(tiles[tileIndex], objectEntry)) tileIndex += 1;
    if (tileIndex >= tiles.length) throw new Error(`no tile for object ${objectEntry.name || objectEntry.look}`);
    numbers.push(firstObjectTile + tiles[tileIndex].number);
    tileIndex += 1;
  }
  return numbers;
}

// objects.json lists an object's fields in this order
// JSON.stringify leaves out a field that is undefined
function orderedObject(objectEntry: ObjectEntry, shuffleGroup: string | undefined, tile: number): GameObject {
  return {
    class: objectEntry.class,
    id: objectEntry.id,
    name: objectEntry.name,
    look: objectEntry.look,
    nameKnown: objectEntry.nameKnown || undefined,
    stacks: objectEntry.stacks || undefined,
    magic: objectEntry.magic || undefined,
    unique: objectEntry.unique || undefined,
    material: objectEntry.material,
    probability: objectEntry.probability,
    delay: objectEntry.delay,
    weight: objectEntry.weight,
    cost: objectEntry.cost,
    smallDamage: objectEntry.smallDamage,
    largeDamage: objectEntry.largeDamage,
    nutrition: objectEntry.nutrition,
    twoHanded: objectEntry.twoHanded || undefined,
    toHit: objectEntry.toHit,
    skill: objectEntry.skill,
    ac: objectEntry.ac,
    magicCancellation: objectEntry.magicCancellation,
    slot: objectEntry.slot,
    charged: objectEntry.charged || undefined,
    hardness: objectEntry.hardness,
    weaponTool: objectEntry.weaponTool || undefined,
    school: objectEntry.school,
    level: objectEntry.level,
    direction: objectEntry.direction,
    power: objectEntry.power,
    extraLabel: objectEntry.extraLabel || undefined,
    shuffleGroup,
    tile,
  };
}

function buildObjects(nethackDirectory: string): GameObject[] {
  const entries = objectEntries(nethackDirectory);
  const groups = shuffleGroups(entries);
  const tiles = objectTileNumbers(entries, nethackDirectory);
  return entries.map((objectEntry, index) => orderedObject(objectEntry, groups[index], tiles[index]));
}

// --------------------------------------------------------------- monsters --

type MonsterEntry = Omit<Monster, "tile">;

interface MonsterClass {
  symbol: string;
  description: string;
}

interface MonsterNames {
  name: string;
  male: string | null;
  female: string | null;
}

interface MonsterTile {
  number: number;
  name: string;
  gender: string;
}

// A_NONE and the three alignments of include/align.h
const MONSTER_ALIGNMENT: Record<string, number | "unaligned"> = { A_NONE: "unaligned", A_CHAOTIC: -1, A_NEUTRAL: 0, A_LAWFUL: 1 };

/** The symbol and description of each monster class: the MONSYM() entries of include/defsym.h */
function monsterClasses(nethackDirectory: string): Map<string, MonsterClass> {
  const header = readSourceFile(nethackDirectory, "include/defsym.h");
  const uncommented = stripComments(header);
  const classes = new Map<string, MonsterClass>();
  for (const call of findCalls(uncommented, ["MONSYM"])) {
    const [index, character, , className, description] = call.args;
    // The MONSYM() of a #define has a parameter name where an entry has its number
    if (call.args.length < 5 || !/^\d+$/.test(index.trim())) continue;
    const quoted = character.trim();
    const symbol = quoted.slice(1, -1).replaceAll("\\'", "'");
    classes.set(className.trim(), { symbol, description: requiredString(description, `description of ${className}`) });
  }
  return classes;
}

/** The weights include/weight.h names */
function namedWeights(nethackDirectory: string): Map<string, number> {
  const header = readSourceFile(nethackDirectory, "include/weight.h");
  const uncommented = stripComments(header);
  const weights = new Map<string, number>();
  for (const weight of uncommented.matchAll(/\b(WT_\w+)\s*=\s*(\d+)/g)) weights.set(weight[1], Number(weight[2]));
  return weights;
}

function weightOrNumber(token: string, weights: Map<string, number>): number {
  const weight = weights.get(token.trim());
  return weight === undefined ? wholeNumber(token) : weight;
}

function monsterAlignment(token: string): number | "unaligned" {
  const alignment = MONSTER_ALIGNMENT[token.trim()];
  return alignment === undefined ? wholeNumber(token) : alignment;
}

/** NAM("name"), or NAMS("male", "female", "either") for a monster whose name depends on its gender */
function monsterNames(token: string): MonsterNames {
  const byGender = wrappedArguments(token, "NAMS");
  if (byGender === null || byGender.length === 0) {
    const single = wrappedArguments(token, "NAM")!;
    return { name: requiredString(single[0], `name in ${token}`), male: null, female: null };
  }
  const male = cString(byGender[0]);
  const female = cString(byGender[1]);
  const either = cString(byGender[2]);
  const name = either || male;
  return { name: required(name, `name in ${token}`), male, female };
}

function monsterAttacks(token: string, attackLists: Map<string, string>): Attack[] {
  const attackList = attackLists.get(token.trim()) ?? token;
  const attacks: Attack[] = [];
  for (const attackToken of wrappedArguments(attackList, "A")!) {
    const attack = wrappedArguments(attackToken, "ATTK");
    if (attack === null || attack.length === 0) continue;
    const [kind, effect, dice, sides] = attack;
    attacks.push({
      kind: kind.trim().slice(3).toLowerCase(),
      effect: effect.trim().slice(3).toLowerCase(),
      dice: wholeNumber(dice),
      sides: wholeNumber(sides),
    });
  }
  return attacks;
}

/** The flags in a list joined by | that start with the prefix, with the prefix dropped */
function flagNames(token: string, prefix: string): string[] {
  const flags = token.split("|").map((flag) => flag.trim());
  return flags.filter((flag) => flag.startsWith(prefix)).map((flag) => flag.slice(prefix.length).toLowerCase());
}

function readMonster(
  args: string[],
  classes: Map<string, MonsterClass>,
  attackLists: Map<string, string>,
  weights: Map<string, number>,
): MonsterEntry {
  const [
    nameToken, classToken, levelToken, generation, attackToken, sizeToken,
    resists, conveys, flags1, flags2, flags3, difficulty, color, constant,
  ] = args;
  const id = constant.trim();
  const names = monsterNames(nameToken);
  const [level, speed, armorClass, magicResistance, alignment] = wrappedArguments(levelToken, "LVL")!;
  const generationList = generation.trim().replace(/^[()]+|[()]+$/g, "");
  const generationFlags = generationList.split("|").map((flag) => flag.trim());
  const frequency = generationFlags.find((flag) => /^\d+$/.test(flag));
  const [weight, nutrition, , size] = wrappedArguments(sizeToken, "SIZ")!;
  const monsterClass = classes.get(classToken.trim()) ?? { symbol: "?", description: "" };
  const flags = [...flagNames(flags1, "M1_"), ...flagNames(flags2, "M2_"), ...flagNames(flags3, "M3_")];
  // The flags of the three sets go in one list and are told apart by name
  if (new Set(flags).size !== flags.length) throw new Error(`${id} has a flag in two sets`);
  return {
    id,
    name: names.name,
    male: names.male || undefined,
    female: names.female || undefined,
    symbol: monsterClass.symbol,
    kind: monsterClass.description,
    level: wholeNumber(level),
    speed: wholeNumber(speed),
    ac: wholeNumber(armorClass),
    magicResistance: wholeNumber(magicResistance),
    alignment: monsterAlignment(alignment),
    frequency: frequency === undefined ? 0 : Number(frequency),
    generationFlags: flagNames(generationList, "G_"),
    attacks: monsterAttacks(attackToken, attackLists),
    weight: weightOrNumber(weight, weights),
    nutrition: weightOrNumber(nutrition, weights),
    size: size.trim().slice(3).toLowerCase(),
    resists: flagNames(resists, "MR_"),
    conveys: flagNames(conveys, "MR_"),
    flags,
    difficulty: wholeNumber(difficulty),
    color: plainWords(color),
  };
}

/** The tiles of win/share/monsters.txt, each headed "# tile 0 (giant ant,male)" */
function monsterTiles(nethackDirectory: string): MonsterTile[] {
  const tileList = readSourceFile(nethackDirectory, "win/share/monsters.txt");
  const headings = [...tileList.matchAll(/^# tile (\d+) \((.*?),(male|female|nogender)\)/gm)];
  return headings.map((heading) => ({ number: Number(heading[1]), name: heading[2], gender: heading[3] }));
}

function tileShowsMonster(tile: MonsterTile, monsterEntry: MonsterEntry): boolean {
  return tile.gender === "male" && (tile.name === monsterEntry.name || tile.name === monsterEntry.male);
}

/**
 * The index of each monster's male tile in a tile2bmp sheet.
 * The tile list is in monsters.h order and has tiles for monsters the build leaves out.
 * Walking both lists in step keeps apart two monsters with one name, such as the forms of a werejackal.
 */
function monsterTileNumbers(entries: MonsterEntry[], nethackDirectory: string): number[] {
  const tiles = monsterTiles(nethackDirectory);
  const numbers: number[] = [];
  let tileIndex = 0;
  for (const monsterEntry of entries) {
    while (tileIndex < tiles.length && !tileShowsMonster(tiles[tileIndex], monsterEntry)) tileIndex += 1;
    if (tileIndex >= tiles.length) throw new Error(`no tile for monster ${monsterEntry.name}`);
    numbers.push(tiles[tileIndex].number);
    tileIndex += 1;
  }
  return numbers;
}

function buildMonsters(nethackDirectory: string): Monster[] {
  const classes = monsterClasses(nethackDirectory);
  const weights = namedWeights(nethackDirectory);
  const header = readSourceFile(nethackDirectory, "include/monsters.h");
  const attackLists = macroReplacements(header);
  const code = codeOf(header);
  const calls = findCalls(code, ["MON"]);
  const entries = calls.map((call) => readMonster(call.args, classes, attackLists, weights));
  const tiles = monsterTileNumbers(entries, nethackDirectory);
  return entries.map((monsterEntry, index) => ({ ...monsterEntry, tile: tiles[index] }));
}

// ------------------------------------------------------------------ roles --

type Initializer = string | Initializer[];

/** One entry of roles[] in src/role.c: the fields of struct Role in include/you.h, in order */
type RoleRow = [
  name: [string, string], rank: [string, string][], lgod: string, ngod: string, cgod: string, filecode: string,
  homebase: string, intermed: string, mnum: string, petnum: string, ldrnum: string, guardnum: string, neminum: string,
  enemy1num: string, enemy2num: string, enemy1sym: string, enemy2sym: string, questarti: string, allow: string,
  attrbase: string[], attrdist: string[], hpadv: string[], enadv: string[], xlev: string, initrecord: string,
  spelbase: string, spelheal: string, spelshld: string, spelarmr: string, spelstat: string, spelspec: string, spelsbon: string,
];

interface RoleTables {
  /** The struct trobj arrays of src/u_init.c: one starting kit, or the kits one is picked from */
  kits: string[];
  /** The struct def_skill array of src/u_init.c */
  skills: string;
  /** The innate array of src/attrib.c */
  intrinsics: string;
}

const INTRINSIC: Record<string, string> = {
  HFast: "speed", HStealth: "stealth", HSearching: "searching", HPoison_resistance: "poison resistance", HWarning: "warning",
  HSleep_resistance: "sleep resistance", HSee_invisible: "see invisible", HFire_resistance: "fire resistance",
  HCold_resistance: "cold resistance", HShock_resistance: "shock resistance", HTeleport_control: "teleport control",
  HInfravision: "infravision",
};

const ROLE_TABLES: Record<string, RoleTables> = {
  Archeologist: { kits: ["Archeologist"], skills: "Skill_A", intrinsics: "arc_abil" },
  Barbarian: { kits: ["Barbarian_0", "Barbarian_1"], skills: "Skill_B", intrinsics: "bar_abil" },
  Caveman: { kits: ["Cave_man"], skills: "Skill_C", intrinsics: "cav_abil" },
  Healer: { kits: ["Healer"], skills: "Skill_H", intrinsics: "hea_abil" },
  Knight: { kits: ["Knight"], skills: "Skill_K", intrinsics: "kni_abil" },
  Monk: { kits: ["Monk"], skills: "Skill_Mon", intrinsics: "mon_abil" },
  Priest: { kits: ["Priest"], skills: "Skill_P", intrinsics: "pri_abil" },
  Ranger: { kits: ["Ranger"], skills: "Skill_Ran", intrinsics: "ran_abil" },
  Rogue: { kits: ["Rogue"], skills: "Skill_R", intrinsics: "rog_abil" },
  Samurai: { kits: ["Samurai"], skills: "Skill_S", intrinsics: "sam_abil" },
  Tourist: { kits: ["Tourist"], skills: "Skill_T", intrinsics: "tou_abil" },
  Valkyrie: { kits: ["Valkyrie"], skills: "Skill_V", intrinsics: "val_abil" },
  Wizard: { kits: ["Wizard"], skills: "Skill_W", intrinsics: "wiz_abil" },
};

const SKILL_LEVEL: Record<string, string> = {
  P_BASIC: "Basic", P_SKILLED: "Skilled", P_EXPERT: "Expert", P_MASTER: "Master", P_GRAND_MASTER: "Grand Master",
};

const STAT: Record<string, string> = { A_STR: "Str", A_INT: "Int", A_WIS: "Wis", A_DEX: "Dex", A_CON: "Con", A_CHA: "Cha" };

const RACES: Record<string, string> = { MH_HUMAN: "human", MH_ELF: "elf", MH_DWARF: "dwarf", MH_GNOME: "gnome", MH_ORC: "orc" };

const ROLE_ALIGNMENT: Record<string, string> = { ROLE_LAWFUL: "lawful", ROLE_NEUTRAL: "neutral", ROLE_CHAOTIC: "chaotic" };

const CLASS_PREFIX: Record<string, string> = {
  potion: "potion of ", scroll: "scroll of ", wand: "wand of ", ring: "ring of ", spellbook: "spellbook of ",
};

const RANDOM_ITEM: Record<string, string> = {
  SCROLL_CLASS: "random scroll", POTION_CLASS: "random potion", RING_CLASS: "random ring", WAND_CLASS: "random wand",
  SPBOOK_CLASS: "random spellbook", FOOD_CLASS: "random food",
};

/** A C brace initializer as nested lists of its values */
function initializer(code: string): Initializer {
  const tokens = code.match(/"(?:[^"\\]|\\.)*"|[{},]|[^{},"\s][^{},"]*/g) ?? [];
  let position = 0;
  function token(): string {
    if (position >= tokens.length) throw new Error("a brace initializer is not closed");
    return tokens[position];
  }
  function value(): Initializer {
    if (token() !== "{") {
      const parts: string[] = [];
      while (token() !== "," && token() !== "}") {
        parts.push(token().trim());
        position += 1;
      }
      return parts.join(" ").trim();
    }
    position += 1;
    const values: Initializer[] = [];
    while (token() !== "}") {
      values.push(value());
      if (token() === ",") position += 1;
    }
    position += 1;
    return values;
  }
  return value();
}

/** The rows of the array that a declaration such as "struct trobj Knight" starts */
function arrayRows(code: string, declaration: string): string[][] {
  const array = new RegExp(`${declaration}\\[\\] = (\\{.*?\\n\\});`, "s");
  const match = array.exec(code)!;
  return initializer(match[1]) as string[][];
}

/** The A() entries of include/artilist.h that name an artifact */
function artifactCalls(nethackDirectory: string): MacroCall[] {
  const header = readSourceFile(nethackDirectory, "include/artilist.h");
  const code = codeOf(header);
  const calls = findCalls(code, ["A"]);
  return calls.filter((call) => !!cString(call.args[0]));
}

function artifactConstant(call: MacroCall): string {
  const baseName = call.args[call.args.length - 1];
  return "ART_" + baseName.trim();
}

function artifactNames(nethackDirectory: string): Map<string, string> {
  const names = new Map<string, string>();
  for (const call of artifactCalls(nethackDirectory)) {
    const name = requiredString(call.args[0], "artifact name");
    names.set(artifactConstant(call), name);
  }
  return names;
}

function itemName(objectsById: Map<string, GameObject>, id: string, classSymbol: string): string {
  const gameObject = objectsById.get(id);
  if (gameObject) return (CLASS_PREFIX[gameObject.class] ?? "") + gameObject.name;
  return RANDOM_ITEM[classSymbol] ?? id.toLowerCase();
}

/** One starting kit: the rows of a struct trobj array in src/u_init.c */
function startingKit(kitCode: string, table: string, objectsById: Map<string, GameObject>): KitItem[] {
  const items: KitItem[] = [];
  for (const row of arrayRows(kitCode, `struct trobj ${table}`)) {
    if (row.length === 0 || row[0] === "0") continue;
    if (row.length !== 6) throw new Error(`a row of ${table} has ${row.length} fields, and struct trobj has 6`);
    const [id, enchantment, classSymbol, lowestQuantity, highestQuantity, blessed] = row;
    // UNDEF_SPE, '\177' in src/u_init.c, leaves the enchantment to the game
    const fixedEnchantment = !["UNDEF_SPE", "'\\177'"].includes(enchantment);
    items.push({
      name: itemName(objectsById, id, classSymbol),
      id: id === "UNDEF_TYP" ? null : id,
      quantity: lowestQuantity === highestQuantity ? wholeNumber(lowestQuantity) : `${lowestQuantity}–${highestQuantity}`,
      enchantment: fixedEnchantment ? wholeNumber(enchantment) : null,
      blessed: blessed === "1",
    });
  }
  return items;
}

/** Each skill a role can train and how far: the rows of a struct def_skill array in src/u_init.c */
function roleSkills(kitCode: string, table: string): Role["skills"] {
  const rows = arrayRows(kitCode, `def_skill ${table}`);
  const trained = rows.filter((row) => row.length > 0 && row[0] !== "P_NONE");
  return trained.map(([skill, highest]) => ({ skill: skillName(skill), highest: SKILL_LEVEL[highest] ?? highest }));
}

/** What a role or race gains and at which level: the rows of an innate array in src/attrib.c */
function intrinsics(intrinsicCode: string, table: string): Intrinsic[] {
  const array = new RegExp(`${table}\\[\\] = (\\{.*?\\{ 0, 0, 0, 0 \\} \\})`, "s");
  const match = array.exec(intrinsicCode)!;
  const rows = initializer(match[1]) as string[][];
  const gains = rows.filter((row) => row.length > 0 && row[0] !== "0");
  return gains.map(([level, ability, gainMessage]) => {
    const property = ability.replace(/[&()\s]/g, "");
    const feeling = cString(gainMessage);
    return { level: wholeNumber(level), what: INTRINSIC[property] ?? property, message: feeling ? `You feel ${feeling}!` : null };
  });
}

function roleRows(nethackDirectory: string): RoleRow[] {
  const roleFile = readSourceFile(nethackDirectory, "src/role.c");
  const roleCode = codeOf(roleFile);
  const declaration = "roles[NUM_ROLES+1] = ";
  const declared = roleCode.indexOf(declaration + "{");
  if (declared === -1) throw new Error("no roles[] in src/role.c");
  const tableCode = roleCode.slice(declared + declaration.length);
  const table = initializer(tableCode) as Initializer[];
  // The last entry ends the table: UNDEFINED_ROLE, or zeros in braces
  return table.filter((row): row is RoleRow => Array.isArray(row) && Array.isArray(row[0]) && row[0][0] !== "0");
}

function god(alignment: string, token: string): Role["gods"][number] {
  const name = cString(token) ?? "";
  // A leading underscore marks a goddess (align_gtitle() in src/pray.c)
  return { alignment, name: name.replace(/^_+/, "") || null, goddess: name.startsWith("_") };
}

function monsterName(monstersByConstant: Map<string, Monster>, constant: string): string | null {
  const monster = monstersByConstant.get(constant.trim());
  return monster ? monster.name : null;
}

function buildRoles(nethackDirectory: string, gameObjects: GameObject[], monsters: Monster[]): Role[] {
  const objectsById = new Map(gameObjects.map((gameObject) => [gameObject.id, gameObject]));
  const monstersByConstant = new Map(monsters.map((monster) => ["PM_" + monster.id, monster]));
  const artifacts = artifactNames(nethackDirectory);
  const classes = monsterClasses(nethackDirectory);
  const kitFile = readSourceFile(nethackDirectory, "src/u_init.c");
  const kitCode = codeOf(kitFile);
  const intrinsicFile = readSourceFile(nethackDirectory, "src/attrib.c");
  const intrinsicCode = codeOf(intrinsicFile);
  const named = (constant: string) => monsterName(monstersByConstant, constant);

  return roleRows(nethackDirectory).map((row) => {
    const [
      name, rank, lgod, ngod, cgod, filecode, homebase, intermed, mnum, petnum, ldrnum, guardnum, neminum,
      enemy1num, enemy2num, enemy1sym, enemy2sym, questarti, allow, , , hpadv, , , ,
      spelbase, spelheal, spelshld, spelarmr, spelstat, spelspec, spelsbon,
    ] = row;
    const roleName = requiredString(name[0], "role name");
    const tables = ROLE_TABLES[roleName];
    const allowed = allow.split("|").map((flag) => flag.trim());
    const enemies = [named(enemy1num), named(enemy2num)].filter((enemy) => enemy !== null);
    const enemySymbols = [enemy1sym.trim(), enemy2sym.trim()].filter((symbol) => classes.has(symbol));
    const stat = spelstat.trim();
    const leader = named(ldrnum);
    const guardian = named(guardnum);
    const nemesis = named(neminum);
    const artifact = artifacts.get(questarti.trim());
    const role: Role = {
      name: roleName,
      female: cString(name[1]),
      code: requiredString(filecode, `code of ${roleName}`),
      monster: required(named(mnum), `monster of ${roleName}`),
      ranks: rank.map(([title, femaleTitle]) => ({
        title: requiredString(title, `rank title of ${roleName}`),
        femaleTitle: cString(femaleTitle),
      })),
      gods: [god("lawful", lgod), god("neutral", ngod), god("chaotic", cgod)],
      races: allowed.filter((flag) => Object.hasOwn(RACES, flag)).map((flag) => RACES[flag]),
      alignments: allowed.filter((flag) => Object.hasOwn(ROLE_ALIGNMENT, flag)).map((flag) => ROLE_ALIGNMENT[flag]),
      pet: named(petnum),
      quest: {
        home: requiredString(homebase, `quest home of ${roleName}`),
        goal: requiredString(intermed, `quest goal of ${roleName}`),
        leader: required(leader, `quest leader of ${roleName}`),
        guardian: required(guardian, `quest guardian of ${roleName}`),
        nemesis: required(nemesis, `quest nemesis of ${roleName}`),
        enemies,
        enemyKinds: enemySymbols.map((symbol) => classes.get(symbol)!.description),
        artifact: required(artifact, `quest artifact of ${roleName}`),
      },
      // infix, the fixed hit points of a new character (struct RoleAdvance in include/you.h)
      startingHp: wholeNumber(hpadv[0]),
      spell: {
        base: wholeNumber(spelbase),
        heal: wholeNumber(spelheal),
        shield: wholeNumber(spelshld),
        armor: wholeNumber(spelarmr),
        stat: STAT[stat] ?? stat,
        special: itemName(objectsById, spelspec.trim(), "").replaceAll("spellbook of ", ""),
        specialBonus: wholeNumber(spelsbon),
      },
      kits: tables.kits.map((kit) => startingKit(kitCode, kit, objectsById)),
      skills: roleSkills(kitCode, tables.skills),
      intrinsics: intrinsics(intrinsicCode, tables.intrinsics),
    };
    return role;
  });
}

function buildRaceIntrinsics(nethackDirectory: string): Record<string, Intrinsic[]> {
  const intrinsicFile = readSourceFile(nethackDirectory, "src/attrib.c");
  const intrinsicCode = codeOf(intrinsicFile);
  const races = ["human", "elf", "dwarf", "gnome", "orc"];
  const byRace: Record<string, Intrinsic[]> = {};
  for (const race of races) byRace[race] = intrinsics(intrinsicCode, race.slice(0, 3) + "_abil");
  return byRace;
}

// -------------------------------------------------------------- artifacts --

// A_NONE and the three alignments of include/align.h
const ARTIFACT_ALIGNMENT: Record<string, Artifact["alignment"]> = { A_NONE: null, A_CHAOTIC: "chaotic", A_NEUTRAL: "neutral", A_LAWFUL: "lawful" };

/** The three-letter code of each role, keyed by the PM_ constant of its monster */
function roleCodes(rows: RoleRow[]): Map<string, string> {
  const codes = new Map<string, string>();
  for (const row of rows) {
    const [name, , , , , filecode, , , mnum] = row;
    const code = requiredString(filecode, `code of ${name[0]}`);
    codes.set(mnum.trim(), code);
  }
  return codes;
}

/** The ART_ constant of each role's quest artifact */
function questArtifacts(rows: RoleRow[]): Set<string> {
  const constants = new Set<string>();
  for (const row of rows) {
    const [, , , , , , , , , , , , , , , , , questarti] = row;
    constants.add(questarti.trim());
  }
  return constants;
}

function buildArtifacts(nethackDirectory: string, monsters: Monster[]): Artifact[] {
  const rows = roleRows(nethackDirectory);
  const codes = roleCodes(rows);
  const quests = questArtifacts(rows);
  const monstersByConstant = new Map(monsters.map((monster) => ["PM_" + monster.id, monster]));
  return artifactCalls(nethackDirectory).map((call) => {
    const [nam, typ, s1, , , , , , , al, cl, rac] = call.args;
    const id = artifactConstant(call);
    const name = requiredString(nam, "artifact name");
    const role = cl.trim();
    const artifact: Artifact = {
      id,
      name,
      baseItemId: typ.trim(),
      alignment: ARTIFACT_ALIGNMENT[al.trim()],
      role: role === "NON_PM" ? null : required(codes.get(role), `role of ${name}`),
      race: monsterName(monstersByConstant, rac),
      quest: quests.has(id),
      flags: flagNames(s1.replace(/[()]/g, ""), "SPFX_"),
    };
    return artifact;
  });
}

// ----------------------------------------------------------- encyclopedia --

interface EncyclopediaEntry {
  /** Lowercase names, with * for any run of characters and ? for one. A key starting with ~ excludes what it fits. */
  keys: string[];
  lines: string[];
}

/** The game's encyclopedia, dat/data.base. Its header describes the format. */
function encyclopediaEntries(nethackDirectory: string): EncyclopediaEntry[] {
  const entries: EncyclopediaEntry[] = [];
  let keys: string[] = [];
  let lines: string[] = [];
  const dataBase = readSourceFile(nethackDirectory, "dat/data.base");
  for (const line of dataBase.split("\n")) {
    if (line.startsWith("#")) continue;
    const blank = line.trim() === "";
    if (line.startsWith("\t") || line.startsWith(" ") || (blank && lines.length > 0)) {
      lines.push(line);
    } else if (!blank) {
      if (lines.length > 0) {
        entries.push({ keys, lines });
        keys = [];
        lines = [];
      }
      keys.push(line.trim().toLowerCase());
    }
  }
  if (keys.length > 0) entries.push({ keys, lines });
  return entries;
}

/** Whether the name fits the key, read without the ~ of an excluding key */
function fitsKey(name: string, key: string): boolean {
  const wildcards = key.startsWith("~") ? key.slice(1) : key;
  const literal = wildcards.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  const pattern = literal.replaceAll("*", ".*").replaceAll("?", ".");
  return new RegExp(`^${pattern}$`, "s").test(name);
}

/** The lines of the first entry with a key the name fits, or null when there is none */
function encyclopediaLines(entries: EncyclopediaEntry[], name: string): string[] | null {
  const lowerName = name.toLowerCase();
  for (const entry of entries) {
    const key = entry.keys.find((candidate) => fitsKey(lowerName, candidate));
    if (key !== undefined && !key.startsWith("~")) return entry.lines;
  }
  return null;
}

/**
 * Turns an entry's lines into paragraphs. A citation, a line of only "[...]" text, becomes its own paragraph.
 * A line indented further than the paragraph it is in is verse and keeps its line break.
 */
function paragraphs(lines: string[]): string[] {
  const finished: string[] = [];
  let current: string[] = [];
  const endParagraph = () => {
    if (current.length > 0) finished.push(current.join("\n"));
    current = [];
  };
  for (const line of lines) {
    if (line.trim() === "") {
      endParagraph();
      continue;
    }
    const body = line.replace(/^[\t ]+/, "");
    const tabs = line.length - line.replace(/^\t+/, "").length;
    if (body.startsWith("[") && body.trimEnd().endsWith("]") && tabs > 1) {
      endParagraph();
      finished.push("— " + body.trim().slice(1, -1));
    } else if (current.length > 0 && tabs > 1) {
      current.push(body.trimEnd());
    } else if (current.length > 0) {
      current[current.length - 1] += " " + body.trim();
    } else {
      current.push(body.trim());
    }
  }
  endParagraph();
  return finished;
}

/** The encyclopedia text of each monster that has an entry, keyed by the monster's id */
function buildEncyclopedia(nethackDirectory: string, monsters: Monster[]): Map<string, string[]> {
  const entries = encyclopediaEntries(nethackDirectory);
  const encyclopedia = new Map<string, string[]>();
  for (const monster of monsters) {
    const lines = encyclopediaLines(entries, monster.name!);
    if (lines !== null && lines.length > 0) encyclopedia.set(monster.id, paragraphs(lines));
  }
  return encyclopedia;
}

// ------------------------------------------------------------- level maps --

const LEVEL_MAPS = ["minend-1", "minend-2", "minend-3", "knox", "medusa-1", "medusa-2", "medusa-3", "medusa-4", "minetn-1", "minetn-5", "minetn-6", "castle", "valley", "orcus", "baalz", "tower1", "tower2", "tower3",
  "wizard1", "wizard2", "wizard3", "sanctum", "astral",
  "bigrm-1", "bigrm-2", "bigrm-3", "bigrm-4", "bigrm-5", "bigrm-6", "bigrm-7", "bigrm-8", "bigrm-9", "bigrm-10", "bigrm-12", "bigrm-13"];

const MAP_PATTERN = /des\.map\([^)]*?\[\[\n(.*?)\]\]/s;

/** The rows of the first des.map() in a level's Lua file, padded to one width */
function levelMap(nethackDirectory: string, level: string): string[] {
  const lua = readSourceFile(nethackDirectory, `dat/${level}.lua`);
  const map = MAP_PATTERN.exec(lua)!;
  const rows = map[1].split("\n").slice(0, -1);
  const width = Math.max(...rows.map((row) => row.length));
  return rows.map((row) => row.padEnd(width));
}

const QUEST_STAGES = ["strt", "loca", "goal"];

/** The quest level files that hold a map, such as Arc-strt */
function questLevels(nethackDirectory: string, roles: Role[]): string[] {
  const names = roles.flatMap((role) => QUEST_STAGES.map((stage) => `${role.code}-${stage}`));
  // the Monk's middle level picks one of several small maps at random, so it has no single map to show
  return names.filter((level) => MAP_PATTERN.test(readSourceFile(nethackDirectory, `dat/${level}.lua`)));
}

function points(lua: string, pattern: RegExp): [number, number][] {
  return [...lua.matchAll(pattern)].map((match) => [Number(match[1]), Number(match[2])]);
}

/** Where a level file puts the named monster, when it gives the square as numbers */
function monsterSquare(lua: string, name: string): [number, number] | null {
  const id = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const table = new RegExp(`des\\.monster\\(\\s*\\{\\s*id\\s*=\\s*"${id}"\\s*,\\s*x\\s*=\\s*(\\d+)\\s*,\\s*y\\s*=\\s*(\\d+)`, "i");
  const coord = new RegExp(`des\\.monster\\(\\s*\\{\\s*id\\s*=\\s*"${id}"\\s*,\\s*coord\\s*=\\s*\\{\\s*(\\d+)\\s*,\\s*(\\d+)`, "i");
  const plain = new RegExp(`des\\.monster\\(\\s*"${id}"\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)`, "i");
  const match = table.exec(lua) ?? coord.exec(lua) ?? plain.exec(lua);
  return match ? [Number(match[1]), Number(match[2])] : null;
}

function questLevel(nethackDirectory: string, level: string, role: Role): QuestLevel {
  const lua = stripLuaComments(readSourceFile(nethackDirectory, `dat/${level}.lua`));
  const rows = levelMap(nethackDirectory, level);
  const flags = /des\.level_flags\((.*?)\)/.exec(lua)?.[1] ?? "";
  const stairs = [...lua.matchAll(/des\.stair\(\s*"(up|down)"\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/g)];
  // a square the level file names beyond the map's edge lies in the random part of the level
  const onMap = (x: number, y: number) => rows[y]?.[x] !== undefined;
  const placed = (square: [number, number] | null) => (square && onMap(...square) ? square : null);
  const doors = points(lua, /des\.door\(\s*"\w+"\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/g);
  return {
    flips: flags.includes('"noflip"') ? "none" : flags.includes('"noflipy"') ? "leftRight" : null,
    features: ([
      ...stairs.map((match): QuestLevel["features"][number] => [match[1] === "up" ? "stairsUp" : "stairsDown", Number(match[2]), Number(match[3])]),
      ...points(lua, /des\.altar\(\s*\{[^}]*?x\s*=\s*(\d+)\s*,\s*y\s*=\s*(\d+)/g).map(([x, y]): QuestLevel["features"][number] => ["altar", x, y]),
      ...points(lua, /des\.feature\(\s*"fountain"\s*,\s*(\d+)\s*,\s*(\d+)/g).map(([x, y]): QuestLevel["features"][number] => ["fountain", x, y]),
      // the magic portal back to the dungeon, when its region is one square of the map
      ...points(lua, /des\.levregion\(\s*\{\s*region\s*=\s*\{\s*(\d+)\s*,\s*(\d+)\s*,\s*\1\s*,\s*\2\s*\}\s*,\s*type\s*=\s*"branch"/g).map(([x, y]): QuestLevel["features"][number] => ["portal", x, y]),
    ] as QuestLevel["features"]).filter(([, x, y]) => onMap(x, y)),
    // a door the map already draws needs no cutting
    cutDoors: doors.filter(([x, y]) => onMap(x, y) && !"+S".includes(rows[y][x])),
    leader: placed(monsterSquare(lua, role.quest.leader)),
    nemesis: placed(monsterSquare(lua, role.quest.nemesis)),
  };
}

function stripLuaComments(lua: string): string {
  return lua.replace(/^\s*--.*$/gm, "");
}

function questLevelsJson(nethackDirectory: string, roles: Role[]): string {
  const entries = roles.flatMap((role) =>
    questLevels(nethackDirectory, [role]).map((level): JsonEntry => [level, JSON.stringify(questLevel(nethackDirectory, level, role))]),
  );
  return linePerEntry(entries);
}

// --------------------------------------------------------------- dungeons --

type LuaValue = string | number | LuaValue[] | LuaFields;
interface LuaFields {
  [key: string]: LuaValue;
}

function luaTokens(lua: string): string[] {
  return stripLuaComments(lua).match(/"[^"]*"|-?\d+|\w+|[{}=,]/g) ?? [];
}

/** Takes one value off the front of the tokens: a string, a whole number or a table */
function readLuaValue(tokens: string[]): LuaValue {
  const token = required(tokens.shift(), "Lua value");
  if (token === "{") return readLuaTable(tokens);
  if (token.startsWith('"')) return token.slice(1, -1);
  return wholeNumber(token);
}

/** A table that lists values is an array. One that names them is an object. */
function readLuaTable(tokens: string[]): LuaValue[] | LuaFields {
  const items: LuaValue[] = [];
  const fields: LuaFields = {};
  while (tokens[0] !== "}") {
    if (tokens[1] === "=") {
      const key = required(tokens.shift(), "Lua key");
      tokens.shift();
      fields[key] = readLuaValue(tokens);
    } else {
      items.push(readLuaValue(tokens));
    }
    if (tokens[0] === ",") tokens.shift();
  }
  tokens.shift();
  return items.length ? items : fields;
}

function luaNumber(fields: LuaFields, key: string, missing: number): number {
  const value = fields[key] ?? missing;
  if (typeof value !== "number") throw new Error(`${key} is not a number`);
  return value;
}

function luaText(fields: LuaFields, key: string): string | null {
  const value = fields[key] ?? null;
  if (value !== null && typeof value !== "string") throw new Error(`${key} is not a string`);
  return value;
}

function luaTables(fields: LuaFields, key: string): LuaFields[] {
  const value = fields[key] ?? [];
  if (!Array.isArray(value)) throw new Error(`${key} is not a list`);
  return value as LuaFields[];
}

function dungeonPlacement(fields: LuaFields): DungeonPlacement {
  return {
    name: required(luaText(fields, "name"), "name"),
    base: luaNumber(fields, "base", 0),
    range: luaNumber(fields, "range", 0),
    chainedTo: luaText(fields, "chainlevel"),
  };
}

function dungeonLevel(fields: LuaFields): DungeonLevel {
  return { ...dungeonPlacement(fields), chance: luaNumber(fields, "chance", 100) };
}

function dungeonBranch(fields: LuaFields): DungeonBranch {
  const direction = luaText(fields, "direction") === "up" ? "up" : "down";
  const portal = luaText(fields, "branchtype") === "portal";
  return { ...dungeonPlacement(fields), direction, portal };
}

function buildDungeons(nethackDirectory: string): Dungeon[] {
  const lua = readSourceFile(nethackDirectory, "dat/dungeon.lua");
  // inside braces the file's assignments read as one table
  const file = readLuaValue(luaTokens(`{\n${lua}}`)) as LuaFields;
  return luaTables(file, "dungeon").map((fields) => ({
    name: required(luaText(fields, "name"), "name"),
    base: luaNumber(fields, "base", 0),
    range: luaNumber(fields, "range", 0),
    entry: luaNumber(fields, "entry", 0),
    levels: luaTables(fields, "levels").map(dungeonLevel),
    branches: luaTables(fields, "branches").map(dungeonBranch),
  }));
}

// ---------------------------------------------------------------- options --

const OPTION_SET_IN: Record<string, OptionSetIn> = {
  set_in_sysconf: "sysconf",
  set_in_config: "config",
  set_viaprog: "config",
  set_gameview: "config",
  set_in_game: "game",
  set_wizonly: "wizard",
  set_wiznofuz: "wizard",
  set_hidden: "hidden",
};

const OPTION_KIND: Record<string, GameOption["kind"]> = { NHOPTB: "boolean", NHOPTC: "compound", NHOPTP: "prefix", NHOPTO: "statement" };

/** One entry of include/optlist.h. A boolean whose starting value is a per-interface macro gets no "on". */
function readOption(call: MacroCall): GameOption {
  const kind = OPTION_KIND[call.macro];
  // NHOPTO leads with the name as a string, then an identifier the others do not have
  const args = kind === "statement" ? [requiredString(call.args[0], "option name"), call.args[1], ...call.args.slice(3)] : call.args;
  const setWhere = args[4];
  const startsOn = args[5];
  const negatable = kind === "boolean" ? args[6] : args[5];
  // the alias is the argument before the description, which only a boolean follows with two more
  const alias = kind === "boolean" ? args[args.length - 4] : args[args.length - 2];
  const description = cString(args[args.length - 1]);
  const option: GameOption = { name: args[0], kind, section: args[1] as OptionSection, setIn: required(OPTION_SET_IN[setWhere], `place to set ${args[0]}`) };
  if (kind === "boolean" && ["On", "Off"].includes(startsOn)) option.on = startsOn === "On";
  if (negatable === "Yes") option.negatable = true;
  const aliasText = cString(alias);
  if (aliasText && aliasText !== option.name) option.alias = aliasText;
  if (description && description !== "(not applicable)") option.description = description.replaceAll('\\"', '"');
  return option;
}

/** Roff text as plain text */
function plainRoff(text: string): string {
  return text
    .replace(/\s*\\".*$/gm, "")
    .replace(/\\f\(CR|\\f[PIBR]/g, "")
    .replace(/\\\((oq|cq)/g, "'")
    .replace(/\\\((dq|lq|rq)/g, '"')
    .replaceAll("\\(em", ", ")
    .replaceAll("\\(ha", "^")
    .replaceAll("\\(ti", "~")
    .replaceAll("\\&", "")
    .replaceAll("\\e", "\\")
    .replace(/\\([- `])/g, "$1")
    .replace(/``|''/g, '"');
}

/** The option an ".lp" line of the Guidebook starts an entry for, or null when the line continues the entry before it */
function guidebookEntryName(line: string): string | null {
  const match = /^\.lp "?(?:OPTION=)?([A-Za-z]\w*)/.exec(line);
  return match ? match[1] : null;
}

// "The possible values are:" at the end of a paragraph, which introduces a table that is not read
const LEAD_IN_TO_VALUES = /(?<=[.)]) [^.]*:$/;

/** The first paragraph of each entry in one stretch of the Guidebook. Entries that share one text each get it. */
function guidebookEntryTexts(nethackDirectory: string, firstLine: string, lineAfter: string): Map<string, string> {
  const guidebook = readSourceFile(nethackDirectory, "doc/Guidebook.mn");
  const start = guidebook.indexOf(`\n${firstLine}\n`);
  const end = guidebook.indexOf(`\n${lineAfter}\n`, start);
  if (start < 0 || end < start) throw new Error(`the Guidebook's entries after "${firstLine}" were not found`);
  const texts = new Map<string, string>();
  // The entries the text being read belongs to
  let names: string[] = [];
  let words: string[] = [];
  let paragraphDone = false;
  const finishEntry = (): void => {
    const text = plainRoff(words.join(" ")).replace(/\s+/g, " ").replace(/ ([.,;)])/g, "$1").trim().replace(LEAD_IN_TO_VALUES, "");
    if (text) for (const name of names) if (!texts.has(name)) texts.set(name, text);
  };
  for (const line of guidebook.slice(start, end).split("\n")) {
    const name = guidebookEntryName(line);
    if (name) {
      if (words.length > 0) {
        finishEntry();
        names = [];
        words = [];
      }
      names.push(name);
      paragraphDone = false;
    } else if (/^\.(lp|PS|sd|hn|pg)\b/.test(line)) {
      // a second paragraph or a table of values ends the first paragraph
      if (words.length > 0) paragraphDone = true;
    } else if (paragraphDone) {
      continue;
    } else if (line.startsWith(".op ")) {
      words.push(line.slice(4).replaceAll('"', ""));
    } else if (!line.startsWith(".")) {
      words.push(line);
    }
  }
  finishEntry();
  return texts;
}

/** Every option once. An option written once per platform keeps its first entry. */
function buildOptions(nethackDirectory: string): GameOption[] {
  const code = codeOf(readSourceFile(nethackDirectory, "include/optlist.h"));
  const texts = guidebookEntryTexts(nethackDirectory, "Customization options", "Regular Expressions");
  const options = new Map<string, GameOption>();
  for (const call of findCalls(code, Object.keys(OPTION_KIND))) {
    const option = readOption(call);
    if (options.has(option.name)) continue;
    const text = texts.get(option.name);
    if (text) option.guidebook = text;
    options.set(option.name, option);
  }
  for (const condition of buildConditionOptions(nethackDirectory)) options.set(condition.name, condition);
  return [...options.values()];
}

/** The first of the three spellings src/botl.c conditions[] gives each status condition, by its bl_ name */
function conditionStatusWords(code: string): Map<string, string> {
  const words = new Map<string, string>();
  const table = tableBody(code, "conditions[] = {");
  for (const row of table.matchAll(/\{\s*\d+\s*,\s*\w+\s*,\s*(bl_\w+)\s*,\s*\{\s*"([^"]+)"/g)) words.set(row[1], row[2]);
  return words;
}

/** The text of a C table from the line that opens it to the "};" that closes it */
function tableBody(code: string, opening: string): string {
  const start = code.indexOf(opening);
  const end = code.indexOf("};", start);
  if (start < 0 || end < start) throw new Error(`no table starts with ${opening}`);
  return code.slice(start, end);
}

/** One on/off option for each row of src/botl.c condtests[], named cond_ and the row's name */
function buildConditionOptions(nethackDirectory: string): GameOption[] {
  const code = codeOf(readSourceFile(nethackDirectory, "src/botl.c"));
  const statusWords = conditionStatusWords(code);
  const table = tableBody(code, "condtests[CONDITION_COUNT] = {");
  const rows = [...table.matchAll(/\{\s*(bl_\w+)\s*,\s*"(\w+)"\s*,\s*opt_(?:in|out)\s*,\s*(TRUE|FALSE)/g)];
  if (rows.length === 0) throw new Error("no status conditions were found");
  return rows.map((row) => ({
    name: `cond_${row[2]}`,
    kind: "boolean",
    section: "Status",
    setIn: "game",
    on: row[3] === "TRUE",
    negatable: true,
    statusWord: required(statusWords.get(row[1]), `status word of ${row[1]}`),
  }));
}

/** The player's rows of src/cfgfiles.c config_line_stmt[], in the order the game tries them */
function buildConfigStatements(nethackDirectory: string): ConfigStatement[] {
  const code = codeOf(readSourceFile(nethackDirectory, "src/cfgfiles.c"));
  const table = tableBody(code, "config_line_stmt[] = {");
  const texts = guidebookEntryTexts(nethackDirectory, "Here is a list of allowed directives:", ".hn 2");
  const statements: ConfigStatement[] = [{ name: "OPTIONS", minLength: Number(required(/"OPTIONS",\s*(\d+)/.exec(table), "OPTIONS row")[1]) }];
  for (const call of findCalls(table, ["CNFL_N", "CNFL_NA"])) {
    const statement: ConfigStatement = { name: call.args[0], minLength: Number(call.args[1]) };
    if (call.macro === "CNFL_NA") statement.sameAs = call.args[2];
    const text = texts.get(statement.name);
    if (text) statement.guidebook = text;
    statements.push(statement);
  }
  return statements;
}

// ------------------------------------------------------------------ files --

function version(nethackDirectory: string): string {
  const patchLevel = readSourceFile(nethackDirectory, "include/patchlevel.h");
  const parts = ["VERSION_MAJOR", "VERSION_MINOR", "PATCHLEVEL"].map((constant) => {
    const define = new RegExp(`#define ${constant} (\\d+)`);
    const match = define.exec(patchLevel)!;
    return match[1];
  });
  return parts.join(".");
}

function objectCountByClass(gameObjects: GameObject[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const gameObject of gameObjects) counts[gameObject.class] = (counts[gameObject.class] ?? 0) + 1;
  return counts;
}

function encyclopediaJson(encyclopedia: Map<string, string[]>): string {
  const entries = [...encyclopedia].map(([id, text]): JsonEntry => {
    const quoted = text.map((paragraph) => JSON.stringify(paragraph));
    return [id, `[${quoted.join(", ")}]`];
  });
  return linePerEntry(entries);
}

function levelMapsJson(nethackDirectory: string, roles: Role[]): string {
  const entries = [...LEVEL_MAPS, ...questLevels(nethackDirectory, roles)].map((level): JsonEntry => {
    const rows = levelMap(nethackDirectory, level);
    const quoted = rows.map((row) => JSON.stringify(row));
    return [level, linePerItem(quoted)];
  });
  return linePerEntry(entries);
}

function raceIntrinsicsJson(raceIntrinsics: Record<string, Intrinsic[]>): string {
  const entries = Object.entries(raceIntrinsics).map(([race, gained]): JsonEntry => [race, JSON.stringify(gained)]);
  return linePerEntry(entries);
}

function recordPerLine(records: object[]): string {
  const lines = records.map((record) => JSON.stringify(record));
  return linePerItem(lines);
}

const nethackDirectory = process.argv[2] ? resolve(process.argv[2]) : NETHACK_DIRECTORY;
checkRelease(nethackDirectory);
const commit = runGit(nethackDirectory, ["rev-parse", "--short", "HEAD"]);
const source = { version: version(nethackDirectory), commit };
const gameObjects = buildObjects(nethackDirectory);
const monsters = buildMonsters(nethackDirectory);
const roles = buildRoles(nethackDirectory, gameObjects, monsters);
const raceIntrinsics = buildRaceIntrinsics(nethackDirectory);
const encyclopedia = buildEncyclopedia(nethackDirectory, monsters);
const options = buildOptions(nethackDirectory);
const artifacts = buildArtifacts(nethackDirectory, monsters);
writeGeneratedFile("nethack-source.json", JSON.stringify(source));
writeGeneratedFile("objects.json", recordPerLine(gameObjects));
writeGeneratedFile("monsters.json", recordPerLine(monsters));
writeGeneratedFile("roles.json", recordPerLine(roles));
writeGeneratedFile("artifacts.json", recordPerLine(artifacts));
writeGeneratedFile("race-intrinsics.json", raceIntrinsicsJson(raceIntrinsics));
writeGeneratedFile("encyclopedia.json", encyclopediaJson(encyclopedia));
writeGeneratedFile("options.json", recordPerLine(options));
writeGeneratedFile("config-statements.json", recordPerLine(buildConfigStatements(nethackDirectory)));
writeGeneratedFile("level-maps.json", levelMapsJson(nethackDirectory, roles));
writeGeneratedFile("quest-levels.json", questLevelsJson(nethackDirectory, roles));
writeGeneratedFile("dungeons.json", recordPerLine(buildDungeons(nethackDirectory)));
console.log("source", source);
console.log("objects", gameObjects.length, JSON.stringify(objectCountByClass(gameObjects)));
console.log("monsters", monsters.length, "with encyclopedia text", encyclopedia.size);
console.log("options", options.length, "with Guidebook text", options.filter((option) => option.guidebook).length);
console.log("roles", roles.length);
console.log("artifacts", artifacts.length);
