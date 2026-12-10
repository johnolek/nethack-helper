// Reads the NetHack source and writes the JSON files in src/data/generated.
// Run: node scripts/build-data.ts [path/to/nethack-git]
import { resolve } from "node:path";
import { linePerEntry, linePerItem, NETHACK_DIRECTORY, readSourceFile, runGit, writeGeneratedFile } from "./source-files.ts";
import type { JsonEntry } from "./source-files.ts";

// ---------------------------------------------------------------- C text --

/** A number the source spells out, or the name of the constant it uses in its place */
type NumberOrName = number | string;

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

function numberOrName(token: string): NumberOrName {
  const trimmed = token.trim();
  // A number with a leading zero is octal in C and stays as written
  return /^-?(0|[1-9]\d*)$/.test(trimmed) ? Number(trimmed) : trimmed;
}

function wholeNumber(token: string): number {
  const trimmed = token.trim();
  if (!/^[+-]?\d+$/.test(trimmed)) throw new Error(`not a whole number: ${token}`);
  return Number(trimmed);
}

/** CLR_BRIGHT_BLUE becomes "bright blue" */
function plainWords(token: string): string {
  return token.trim().toLowerCase().replaceAll("clr_", "").replaceAll("hi_", "").replaceAll("_", " ");
}

/** P_SHORT_SWORD becomes "short sword" */
function skillName(token: string): string {
  return plainWords(token).replace("p ", "");
}

// ---------------------------------------------------------------- objects --

type FieldValue = number | string | null;

/** One entry of include/objects.h. Its other fields depend on the macro that declares it. */
interface GameObject {
  cls: string;
  /** The C name, such as SCR_MAIL */
  sn: string;
  name: string | null;
  [field: string]: FieldValue | undefined;
}

interface ObjectTile {
  number: number;
  description: string | null;
  name: string;
}

const CLASS_OF: Record<string, string> = {
  WEAPON: "weapon", PROJECTILE: "weapon", BOW: "weapon", ARMOR: "armor", HELM: "armor", CLOAK: "armor", SHIELD: "armor",
  GLOVES: "armor", BOOTS: "armor", DRGN_ARMR: "armor", RING: "ring", AMULET: "amulet", TOOL: "tool", CONTAINER: "tool",
  EYEWEAR: "tool", WEPTOOL: "tool", FOOD: "food", POTION: "potion", SCROLL: "scroll", XTRA_SCROLL_LABEL: "scroll",
  SPELL: "spellbook", WAND: "wand", COIN: "coin", GEM: "gem", ROCK: "gem",
};

const SYMBOL_CLASS: Record<string, string> = {
  WEAPON_CLASS: "weapon", ARMOR_CLASS: "armor", RING_CLASS: "ring", AMULET_CLASS: "amulet", TOOL_CLASS: "tool",
  FOOD_CLASS: "food", POTION_CLASS: "potion", SCROLL_CLASS: "scroll", SPBOOK_CLASS: "spellbook", WAND_CLASS: "wand",
  COIN_CLASS: "coin", GEM_CLASS: "gem", ROCK_CLASS: "rock", BALL_CLASS: "ball", CHAIN_CLASS: "chain", VENOM_CLASS: "venom",
  ILLOBJ_CLASS: "strange",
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
function plainObject(args: string[]): GameObject | null {
  const [
    objToken, bitsToken, powerToken, classToken, prob, delay, weight, cost,
    smallDamage, largeDamage, , , nutrition, color, sn,
  ] = args;
  const names = wrappedArguments(objToken, "OBJ");
  const bits = wrappedArguments(bitsToken, "BITS");
  if (names === null || bits === null) return null;
  const classSymbol = classToken.trim();
  const cls = SYMBOL_CLASS[classSymbol] ?? classSymbol;
  const name = cString(names[0]);
  const desc = cString(names[1]);
  if (cls === "strange" || (name === null && desc === null)) return null;
  const power = powerToken.trim();
  return {
    name, desc, cls, kn: numberOrName(bits[0]), merge: numberOrName(bits[1]), magic: numberOrName(bits[4]),
    unique: numberOrName(bits[6]), nowish: numberOrName(bits[7]), mat: plainWords(bits[12]),
    power: power === "0" ? null : plainWords(power), prob: numberOrName(prob), delay: numberOrName(delay),
    wt: numberOrName(weight), cost: numberOrName(cost), sdam: numberOrName(smallDamage), ldam: numberOrName(largeDamage),
    nutr: numberOrName(nutrition), color: plainWords(color), sn: sn.trim(),
  };
}

/** A scroll look with no scroll type behind it */
function spareScrollLabel(args: string[]): GameObject {
  const [label, sn] = args;
  return { name: null, desc: cString(label), cls: "scroll", prob: 0, cost: 100, wt: 5, magic: 1, sn: sn.trim(), extra_label: 1 };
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

/** The fields an object macro's arguments give. The file lists them in this order. */
function macroFields(macro: string, args: NamedArguments): Record<string, FieldValue> {
  switch (macro) {
    case "WEAPON":
      return {
        desc: cString(args.desc), kn: numberOrName(args.kn), merge: numberOrName(args.mg), big: numberOrName(args.bi),
        prob: numberOrName(args.prob), wt: numberOrName(args.wt), cost: numberOrName(args.cost), sdam: numberOrName(args.sdam),
        ldam: numberOrName(args.ldam), hit: numberOrName(args.hitbon), dmgtype: plainWords(args.typ),
        skill: skillName(args.sub), mat: plainWords(args.metal),
      };
    case "PROJECTILE":
      return {
        desc: cString(args.desc), kn: numberOrName(args.kn), merge: 1, prob: numberOrName(args.prob), wt: numberOrName(args.wt),
        cost: numberOrName(args.cost), sdam: numberOrName(args.sdam), ldam: numberOrName(args.ldam),
        hit: numberOrName(args.hitbon), dmgtype: "pierce",
        // A projectile's skill is written negative: -P_BOW
        skill: plainWords(args.sub).replace("-p ", "").replace("p ", ""), mat: plainWords(args.metal), launcher: 1,
      };
    case "BOW":
      return {
        desc: cString(args.desc), kn: numberOrName(args.kn), prob: numberOrName(args.prob), wt: numberOrName(args.wt),
        cost: numberOrName(args.cost), sdam: 2, ldam: 2, hit: numberOrName(args.hitbon), skill: skillName(args.sub),
        mat: plainWords(args.metal),
      };
    case "DRGN_ARMR":
      return {
        desc: null, kn: 1, magic: numberOrName(args.mgc), power: args.power.trim(), prob: 0, delay: 5, wt: 40,
        cost: numberOrName(args.cost), ac: armorBonus(args.ac), mc: 0, slot: "body", mat: "dragon hide",
      };
    case "ARMOR":
    case "HELM":
    case "CLOAK":
    case "SHIELD":
    case "GLOVES":
    case "BOOTS":
      return {
        desc: cString(args.desc), kn: numberOrName(args.kn), magic: numberOrName(args.mgc),
        power: (args.power || args.pow).trim(), prob: numberOrName(args.prob), delay: numberOrName(args.delay),
        wt: numberOrName(args.wt), cost: numberOrName(args.cost), ac: armorBonus(args.ac), mc: numberOrName(args.can),
        slot: armorSlot(macro, args), mat: plainWords(args.metal),
      };
    case "RING":
      return {
        desc: cString(args.stone), kn: 0, power: args.power.trim(), cost: numberOrName(args.cost),
        magic: numberOrName(args.mgc), charged: numberOrName(args.spec), mohs: numberOrName(args.mohs),
        mat: plainWords(args.metal), wt: 3, prob: 1,
      };
    case "AMULET":
      return {
        desc: cString(args.desc), kn: 0, power: args.power.trim(), prob: numberOrName(args.prob), wt: 20, cost: 150, magic: 1,
        mat: "iron",
      };
    case "TOOL":
    case "CONTAINER":
      return {
        desc: cString(args.desc), kn: numberOrName(args.kn), merge: numberOrName(args.mrg ?? "0"),
        magic: numberOrName(args.mgc), charged: numberOrName(args.chg), prob: numberOrName(args.prob),
        wt: numberOrName(args.wt), cost: numberOrName(args.cost), mat: plainWords(args.mat),
        container: macro === "CONTAINER" ? 1 : 0,
      };
    case "EYEWEAR":
      return {
        desc: cString(args.desc), kn: numberOrName(args.kn), merge: 0, magic: 0, charged: 0, prob: numberOrName(args.prob),
        wt: numberOrName(args.wt), cost: numberOrName(args.cost), mat: plainWords(args.mat), eyewear: 1,
      };
    case "WEPTOOL": {
      const hit = numberOrName(args.hitbon);
      const fields = {
        desc: cString(args.desc), kn: numberOrName(args.kn), magic: numberOrName(args.mgc), big: numberOrName(args.bi),
        prob: numberOrName(args.prob), wt: numberOrName(args.wt), cost: numberOrName(args.cost), sdam: numberOrName(args.sdam),
        ldam: numberOrName(args.ldam), hit, skill: skillName(args.sub), mat: plainWords(args.mat), weptool: 1,
      };
      // The source passes a strike mode where the weapon macros pass a to-hit bonus
      if (typeof hit === "string") return { ...fields, hit: 0, dmgtype: plainWords(hit) };
      return fields;
    }
    case "FOOD": {
      const nutrition = wholeNumber(args.nutrition);
      return {
        desc: null, kn: 1, prob: numberOrName(args.prob), delay: numberOrName(args.delay), wt: numberOrName(args.wt),
        nutr: nutrition, cost: Math.floor(nutrition / 20) + 5, mat: plainWords(args.tin),
      };
    }
    case "POTION":
      return {
        desc: cString(args.desc), kn: 0, magic: numberOrName(args.mgc), power: args.power.trim(), prob: numberOrName(args.prob),
        cost: numberOrName(args.cost), wt: 20,
      };
    case "SCROLL":
      return {
        desc: cString(args.text), kn: 0, magic: numberOrName(args.mgc), prob: numberOrName(args.prob),
        cost: numberOrName(args.cost), wt: 5,
      };
    case "SPELL": {
      const level = wholeNumber(args.level);
      return {
        desc: cString(args.desc), kn: 0, school: skillName(args.sub).replaceAll(" spell", ""), prob: numberOrName(args.prob),
        delay: numberOrName(args.delay), level, magic: numberOrName(args.mgc), dir: plainWords(args.dir), cost: level * 100,
        wt: 50,
      };
    }
    case "WAND": {
      const fields = {
        desc: cString(args.typ), kn: 0, prob: numberOrName(args.prob), cost: numberOrName(args.cost),
        magic: numberOrName(args.mgc), dir: plainWords(args.dir), mat: plainWords(args.metal), wt: 7,
      };
      // A wand look with no wand type behind it
      if (cString(args.name) === null) return { ...fields, extra_label: 1 };
      return fields;
    }
    case "COIN":
      return { desc: null, kn: 1, prob: numberOrName(args.prob), cost: numberOrName(args.worth), wt: 1 };
    case "GEM":
      return {
        desc: cString(args.desc), kn: 0, prob: numberOrName(args.prob), wt: numberOrName(args.wt),
        cost: numberOrName(args.gval), mohs: numberOrName(args.mohs), mat: plainWords(args.glass),
        color: plainWords(args.color),
      };
    case "ROCK":
      return {
        desc: cString(args.desc), kn: numberOrName(args.kn), prob: numberOrName(args.prob), wt: numberOrName(args.wt),
        cost: numberOrName(args.gval), magic: numberOrName(args.mgc), mohs: numberOrName(args.mohs),
        mat: plainWords(args.glass),
      };
    default:
      return {};
  }
}

function macroObject(macro: string, args: NamedArguments): GameObject {
  const sn = (args.sn || args.snam).trim();
  const gameObject: GameObject = { cls: CLASS_OF[macro], sn, name: cString(args.name), ...macroFields(macro, args) };
  if (gameObject.power === "0") gameObject.power = null;
  else if (typeof gameObject.power === "string") gameObject.power = plainWords(gameObject.power);
  return gameObject;
}

function lastIndexOfObject(gameObjects: GameObject[], sn: string): number {
  const index = gameObjects.findLastIndex((gameObject) => gameObject.sn === sn);
  if (index === -1) throw new Error(`no object ${sn}`);
  return index;
}

/** Whether the object's look is one of the randomized looks of its class */
function hasShuffledLook(gameObject: GameObject): boolean {
  const cls = gameObject.cls;
  if (cls === "ring" || cls === "wand") return true;
  if (cls === "potion") return gameObject.sn !== "POT_WATER";
  if (["amulet", "scroll", "spellbook"].includes(cls)) return Boolean(gameObject.magic) && !gameObject.unique;
  return false;
}

/** Marks which looks are randomized together */
function addShuffleGroups(gameObjects: GameObject[]): void {
  for (const gameObject of gameObjects) {
    if (hasShuffledLook(gameObject)) gameObject.shuf = gameObject.cls;
  }
  for (const [first, last] of ARMOR_SHUFFLE) {
    const firstIndex = lastIndexOfObject(gameObjects, first);
    const lastIndex = lastIndexOfObject(gameObjects, last);
    for (const gameObject of gameObjects.slice(firstIndex, lastIndex + 1)) gameObject.shuf = gameObject.slot;
  }
}

function dropEmptyFields(gameObject: GameObject): void {
  for (const [field, value] of Object.entries(gameObject)) {
    if (value === null && field !== "name" && field !== "desc") delete gameObject[field];
  }
}

/** The tiles of win/share/objects.txt, each headed "# tile 19 (runed arrow / elven arrow)" or "# tile 21 (silver arrow)" */
function objectTiles(nethackDirectory: string): ObjectTile[] {
  const tileList = readSourceFile(nethackDirectory, "win/share/objects.txt");
  const headings = [...tileList.matchAll(/^# tile (\d+) \((.*?)\)$/gm)];
  return headings.map((heading) => {
    const label = heading[2];
    const divider = label.indexOf(" / ");
    const description = divider === -1 ? null : label.slice(0, divider);
    const name = divider === -1 ? label : label.slice(divider + 3);
    return { number: Number(heading[1]), description, name };
  });
}

function monsterTileCount(nethackDirectory: string): number {
  const tileList = readSourceFile(nethackDirectory, "win/share/monsters.txt");
  const headings = tileList.match(/^# tile \d+ /gm) ?? [];
  return headings.length;
}

function tileShowsObject(tile: ObjectTile, gameObject: GameObject): boolean {
  const name = gameObject.name;
  const description = gameObject.desc ?? null;
  if (!name) return description === tile.description || description === tile.name;
  return tile.name === name && (tile.description === null || description === null || tile.description === description);
}

/**
 * Gives each object the index of its tile in a tile2bmp sheet.
 * The tile list is in objects.h order. It starts with a tile per class and has tiles for objects the build leaves out.
 */
function addObjectTiles(gameObjects: GameObject[], nethackDirectory: string): void {
  const tiles = objectTiles(nethackDirectory);
  // The sheet has every monster tile first, then the objects
  const firstObjectTile = monsterTileCount(nethackDirectory);
  let tileIndex = 0;
  for (const gameObject of gameObjects) {
    while (tileIndex < tiles.length && !tileShowsObject(tiles[tileIndex], gameObject)) tileIndex += 1;
    if (tileIndex >= tiles.length) throw new Error(`no tile for object ${gameObject.name || gameObject.desc}`);
    gameObject.tile = firstObjectTile + tiles[tileIndex].number;
    tileIndex += 1;
  }
}

function buildObjects(nethackDirectory: string): GameObject[] {
  const header = readSourceFile(nethackDirectory, "include/objects.h");
  const parameters = macroParameters(header);
  const macros = [...Object.keys(CLASS_OF), "OBJECT"];
  const gameObjects: GameObject[] = [];
  const code = codeOf(header);
  for (const call of findCalls(code, macros)) {
    if (call.macro === "OBJECT") {
      const gameObject = plainObject(call.args);
      if (gameObject) gameObjects.push(gameObject);
    } else if (call.macro === "XTRA_SCROLL_LABEL") {
      gameObjects.push(spareScrollLabel(call.args));
    } else {
      const macroParameterNames = parameters.get(call.macro)!;
      const args = namedArguments(macroParameterNames, call.args);
      gameObjects.push(macroObject(call.macro, args));
    }
  }
  addShuffleGroups(gameObjects);
  for (const gameObject of gameObjects) {
    dropEmptyFields(gameObject);
    const skill = gameObject.skill;
    if (typeof skill === "string" && skill.startsWith("-")) gameObject.skill = skill.slice(1);
  }
  addObjectTiles(gameObjects, nethackDirectory);
  return gameObjects;
}

// --------------------------------------------------------------- monsters --

/** [kind, effect, number of dice, sides], with the AT_ and AD_ prefixes dropped */
type Attack = [kind: string, effect: string, dice: NumberOrName, sides: NumberOrName];

/** One entry of include/monsters.h */
interface Monster {
  name: string | null;
  sym: string;
  cls: string | null;
  level: NumberOrName;
  speed: NumberOrName;
  ac: NumberOrName;
  mr: NumberOrName;
  align: NumberOrName;
  freq: number;
  gen: string[];
  atk: Attack[];
  wt: NumberOrName;
  nutr: NumberOrName;
  sound: string;
  size: string;
  res: string[];
  conveys: string[];
  m1: string[];
  m2: string[];
  m3: string[];
  diff: NumberOrName;
  color: string;
  /** The C name without its PM_ prefix */
  id: string;
  male?: string;
  female?: string;
  tile?: number;
}

interface MonsterClass {
  symbol: string;
  description: string | null;
}

interface MonsterNames {
  name: string | null;
  male: string | null;
  female: string | null;
}

interface MonsterTile {
  number: number;
  name: string;
  gender: string;
}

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
    classes.set(className.trim(), { symbol, description: cString(description) });
  }
  return classes;
}

/** The alignments, and the weights include/weight.h names */
function monsterConstants(nethackDirectory: string): Map<string, NumberOrName> {
  const constants = new Map<string, NumberOrName>([
    ["A_NONE", "unaligned"],
    ["A_CHAOTIC", -1],
    ["A_NEUTRAL", 0],
    ["A_LAWFUL", 1],
  ]);
  const header = readSourceFile(nethackDirectory, "include/weight.h");
  const uncommented = stripComments(header);
  for (const weight of uncommented.matchAll(/\b(WT_\w+)\s*=\s*(\d+)/g)) constants.set(weight[1], Number(weight[2]));
  return constants;
}

function constantOrNumber(token: string, constants: Map<string, NumberOrName>): NumberOrName {
  const constant = constants.get(token.trim());
  return constant === undefined ? numberOrName(token) : constant;
}

/** NAM("name"), or NAMS("male", "female", "either") for a monster whose name depends on its gender */
function monsterNames(token: string): MonsterNames {
  const byGender = wrappedArguments(token, "NAMS");
  if (byGender === null || byGender.length === 0) {
    const single = wrappedArguments(token, "NAM")!;
    return { name: cString(single[0]), male: null, female: null };
  }
  const male = cString(byGender[0]);
  const female = cString(byGender[1]);
  const either = cString(byGender[2]);
  return { name: either || male, male, female };
}

function monsterAttacks(token: string, attackLists: Map<string, string>): Attack[] {
  const attackList = attackLists.get(token.trim()) ?? token;
  const attacks: Attack[] = [];
  for (const attackToken of wrappedArguments(attackList, "A")!) {
    const attack = wrappedArguments(attackToken, "ATTK");
    if (attack === null || attack.length === 0) continue;
    const [kind, effect, dice, sides] = attack;
    attacks.push([kind.trim().slice(3).toLowerCase(), effect.trim().slice(3).toLowerCase(), numberOrName(dice), numberOrName(sides)]);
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
  constants: Map<string, NumberOrName>,
): Monster {
  const [
    nameToken, classToken, levelToken, generation, attackToken, sizeToken,
    resists, conveys, flags1, flags2, flags3, difficulty, color, id,
  ] = args;
  const names = monsterNames(nameToken);
  const levelTokens = wrappedArguments(levelToken, "LVL")!;
  const level = levelTokens.map((token) => constantOrNumber(token, constants));
  const [experienceLevel, speed, armorClass, magicResistance, alignment] = level;
  const generationList = generation.trim().replace(/^[()]+|[()]+$/g, "");
  const generationFlags = generationList.split("|").map((flag) => flag.trim());
  const frequency = generationFlags.find((flag) => /^\d+$/.test(flag));
  const [weight, nutrition, sound, size] = wrappedArguments(sizeToken, "SIZ")!;
  const monsterClass = classes.get(classToken.trim()) ?? { symbol: "?", description: "" };
  const monster: Monster = {
    name: names.name,
    sym: monsterClass.symbol,
    cls: monsterClass.description,
    level: experienceLevel,
    speed,
    ac: armorClass,
    mr: magicResistance,
    align: typeof alignment === "number" ? alignment : plainWords(alignment),
    freq: frequency === undefined ? 0 : Number(frequency),
    gen: flagNames(generationList, "G_"),
    atk: monsterAttacks(attackToken, attackLists),
    wt: constantOrNumber(weight, constants),
    nutr: constantOrNumber(nutrition, constants),
    sound: sound.trim().slice(3).toLowerCase(),
    size: size.trim().slice(3).toLowerCase(),
    res: flagNames(resists, "MR_"),
    conveys: flagNames(conveys, "MR_"),
    m1: flagNames(flags1, "M1_"),
    m2: flagNames(flags2, "M2_"),
    m3: flagNames(flags3, "M3_"),
    diff: numberOrName(difficulty),
    color: plainWords(color),
    id: id.trim(),
  };
  if (names.male) monster.male = names.male;
  if (names.female) monster.female = names.female;
  return monster;
}

/** The tiles of win/share/monsters.txt, each headed "# tile 0 (giant ant,male)" */
function monsterTiles(nethackDirectory: string): MonsterTile[] {
  const tileList = readSourceFile(nethackDirectory, "win/share/monsters.txt");
  const headings = [...tileList.matchAll(/^# tile (\d+) \((.*?),(male|female|nogender)\)/gm)];
  return headings.map((heading) => ({ number: Number(heading[1]), name: heading[2], gender: heading[3] }));
}

function tileShowsMonster(tile: MonsterTile, monster: Monster): boolean {
  return tile.gender === "male" && (tile.name === monster.name || tile.name === monster.male);
}

/**
 * Gives each monster the index of its male tile in a tile2bmp sheet.
 * The tile list is in monsters.h order and has tiles for monsters the build leaves out.
 * Walking both lists in step keeps apart two monsters with one name, such as the forms of a werejackal.
 */
function addMonsterTiles(monsters: Monster[], nethackDirectory: string): void {
  const tiles = monsterTiles(nethackDirectory);
  let tileIndex = 0;
  for (const monster of monsters) {
    while (tileIndex < tiles.length && !tileShowsMonster(tiles[tileIndex], monster)) tileIndex += 1;
    if (tileIndex >= tiles.length) throw new Error(`no tile for monster ${monster.name}`);
    monster.tile = tiles[tileIndex].number;
    tileIndex += 1;
  }
}

function buildMonsters(nethackDirectory: string): Monster[] {
  const classes = monsterClasses(nethackDirectory);
  const constants = monsterConstants(nethackDirectory);
  const header = readSourceFile(nethackDirectory, "include/monsters.h");
  const attackLists = macroReplacements(header);
  const code = codeOf(header);
  const calls = findCalls(code, ["MON"]);
  const monsters = calls.map((call) => readMonster(call.args, classes, attackLists, constants));
  addMonsterTiles(monsters, nethackDirectory);
  return monsters;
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

interface KitItem {
  name: string;
  sn: string | null;
  qty: number | string;
  spe: number | null;
  blessed: boolean;
}

interface Intrinsic {
  level: number;
  what: string;
  msg: string | null;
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

// The random extras u_init_role() in src/u_init.c hands out. The chances are worked out from the order of its rn2() calls.
const ROLE_EXTRAS: Record<string, { item: string; chance: string }[]> = {
  Archeologist: [
    { item: "tin opener", chance: "1 in 10" },
    { item: "oil lamp", chance: "9 in 40" },
    { item: "magic marker", chance: "27 in 200" },
  ],
  Barbarian: [{ item: "oil lamp", chance: "1 in 6" }],
  Healer: [
    { item: "1001 to 2000 gold", chance: "always" },
    { item: "oil lamp", chance: "1 in 25" },
  ],
  Knight: [{ item: "intrinsic jumping, like a knight in chess", chance: "always" }],
  Monk: [
    { item: "a spellbook of healing, protection or confuse monster", chance: "always" },
    { item: "magic marker", chance: "1 in 4" },
    { item: "oil lamp", chance: "3 in 40" },
  ],
  Priest: [
    { item: "magic marker", chance: "1 in 5" },
    { item: "oil lamp", chance: "2 in 25" },
  ],
  Rogue: [{ item: "blindfold", chance: "1 in 5" }],
  Samurai: [{ item: "blindfold", chance: "1 in 5" }],
  Tourist: [
    { item: "up to 1000 gold", chance: "always" },
    { item: "tin opener", chance: "1 in 25" },
    { item: "leash", chance: "about 1 in 26" },
    { item: "towel", chance: "about 1 in 27" },
    { item: "magic marker", chance: "about 1 in 23" },
  ],
  Valkyrie: [{ item: "oil lamp", chance: "1 in 6" }],
  Wizard: [{ item: "blindfold", chance: "1 in 5" }],
};

const SKILL_LEVEL: Record<string, string> = {
  P_BASIC: "Basic", P_SKILLED: "Skilled", P_EXPERT: "Expert", P_MASTER: "Master", P_GRAND_MASTER: "Grand Master",
};

const STAT: Record<string, string> = { A_STR: "Str", A_INT: "Int", A_WIS: "Wis", A_DEX: "Dex", A_CON: "Con", A_CHA: "Cha" };

const RACES: Record<string, string> = { MH_HUMAN: "human", MH_ELF: "elf", MH_DWARF: "dwarf", MH_GNOME: "gnome", MH_ORC: "orc" };

const ALIGNMENTS: Record<string, string> = { ROLE_LAWFUL: "lawful", ROLE_NEUTRAL: "neutral", ROLE_CHAOTIC: "chaotic" };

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

/** The name of each artifact: the A() entries of include/artilist.h */
function artifactNames(nethackDirectory: string): Map<string, string> {
  const header = readSourceFile(nethackDirectory, "include/artilist.h");
  const uncommented = stripComments(header);
  const names = new Map<string, string>();
  for (const call of findCalls(uncommented, ["A"])) {
    const name = cString(call.args[0]);
    const constant = call.args[call.args.length - 1];
    if (call.args.length > 5 && name) names.set("ART_" + constant.trim(), name);
  }
  return names;
}

function itemName(objectsBySn: Map<string, GameObject>, sn: string, classSymbol: string): string {
  const gameObject = objectsBySn.get(sn);
  if (gameObject) return (CLASS_PREFIX[gameObject.cls] ?? "") + gameObject.name;
  return RANDOM_ITEM[classSymbol] ?? sn.toLowerCase();
}

/** One starting kit: the rows of a struct trobj array in src/u_init.c */
function startingKit(kitCode: string, table: string, objectsBySn: Map<string, GameObject>): KitItem[] {
  const items: KitItem[] = [];
  for (const row of arrayRows(kitCode, `struct trobj ${table}`)) {
    if (row.length === 0 || row[0] === "0") continue;
    if (row.length !== 6) throw new Error(`a row of ${table} has ${row.length} fields, and struct trobj has 6`);
    const [sn, enchantment, classSymbol, lowestQuantity, highestQuantity, blessed] = row;
    // UNDEF_SPE, '\177' in src/u_init.c, leaves the enchantment to the game
    const fixedEnchantment = !["UNDEF_SPE", "'\\177'"].includes(enchantment);
    items.push({
      name: itemName(objectsBySn, sn, classSymbol),
      sn: sn === "UNDEF_TYP" ? null : sn,
      qty: lowestQuantity === highestQuantity ? wholeNumber(lowestQuantity) : `${lowestQuantity}–${highestQuantity}`,
      spe: fixedEnchantment ? wholeNumber(enchantment) : null,
      blessed: blessed === "1",
    });
  }
  return items;
}

/** Each skill a role can train and how far: the rows of a struct def_skill array in src/u_init.c */
function roleSkills(kitCode: string, table: string): [skill: string, highest: string][] {
  const rows = arrayRows(kitCode, `def_skill ${table}`);
  const trained = rows.filter((row) => row.length > 0 && row[0] !== "P_NONE");
  return trained.map(([skill, highest]) => [skillName(skill), SKILL_LEVEL[highest] ?? highest]);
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
    return { level: wholeNumber(level), what: INTRINSIC[property] ?? property, msg: feeling ? `You feel ${feeling}!` : null };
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

function god(align: string, token: string) {
  const name = cString(token) ?? "";
  // A leading underscore marks a goddess (align_gtitle() in src/pray.c)
  return { align, name: name.replace(/^_+/, "") || null, goddess: name.startsWith("_") };
}

function monsterName(monstersByConstant: Map<string, Monster>, constant: string): string | null {
  const monster = monstersByConstant.get(constant.trim());
  return monster ? monster.name : null;
}

function buildRoles(nethackDirectory: string, gameObjects: GameObject[], monsters: Monster[]) {
  const objectsBySn = new Map(gameObjects.map((gameObject) => [gameObject.sn, gameObject]));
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
      name, rank, lgod, ngod, cgod, filecode, homebase, intermed, , petnum, ldrnum, guardnum, neminum,
      enemy1num, enemy2num, enemy1sym, enemy2sym, questarti, allow, attrbase, , hpadv, enadv, , initrecord,
      spelbase, spelheal, spelshld, spelarmr, spelstat, spelspec, spelsbon,
    ] = row;
    const roleName = cString(name[0])!;
    const tables = ROLE_TABLES[roleName];
    const allowed = allow.split("|").map((flag) => flag.trim());
    const enemies = [named(enemy1num), named(enemy2num)].filter((enemy) => enemy);
    const enemySymbols = [enemy1sym.trim(), enemy2sym.trim()].filter((symbol) => classes.has(symbol));
    const stat = spelstat.trim();
    return {
      name: roleName,
      female: cString(name[1]),
      code: cString(filecode),
      ranks: rank.map(([title, femaleTitle]) => [cString(title), cString(femaleTitle)]),
      gods: [god("lawful", lgod), god("neutral", ngod), god("chaotic", cgod)],
      races: allowed.filter((flag) => Object.hasOwn(RACES, flag)).map((flag) => RACES[flag]),
      aligns: allowed.filter((flag) => Object.hasOwn(ALIGNMENTS, flag)).map((flag) => ALIGNMENTS[flag]),
      pet: named(petnum),
      quest: {
        home: cString(homebase),
        goal: cString(intermed),
        leader: named(ldrnum),
        guardian: named(guardnum),
        nemesis: named(neminum),
        enemies,
        enemy_classes: enemySymbols.map((symbol) => classes.get(symbol)!.description),
        artifact: artifacts.get(questarti.trim()) ?? null,
      },
      attr_base: attrbase.map(wholeNumber),
      hp: hpadv.map(wholeNumber),
      energy: enadv.map(wholeNumber),
      align_record: wholeNumber(initrecord),
      spell: {
        base: wholeNumber(spelbase),
        heal: wholeNumber(spelheal),
        shield: wholeNumber(spelshld),
        armor: wholeNumber(spelarmr),
        stat: STAT[stat] ?? stat,
        special: itemName(objectsBySn, spelspec.trim(), "").replaceAll("spellbook of ", ""),
        special_bonus: wholeNumber(spelsbon),
      },
      inventory: tables.kits.map((kit) => startingKit(kitCode, kit, objectsBySn)),
      extras: ROLE_EXTRAS[roleName] ?? [],
      skills: roleSkills(kitCode, tables.skills),
      intrinsics: intrinsics(intrinsicCode, tables.intrinsics),
    };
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

const LEVEL_MAPS = ["minend-1", "minend-2", "minend-3"];

/** The rows of the first des.map() in a level's Lua file, padded to one width */
function levelMap(nethackDirectory: string, level: string): string[] {
  const lua = readSourceFile(nethackDirectory, `dat/${level}.lua`);
  const map = /des\.map\(.*?\[\[\n(.*?)\]\]/s.exec(lua)!;
  const rows = map[1].split("\n").slice(0, -1);
  const width = Math.max(...rows.map((row) => row.length));
  return rows.map((row) => row.padEnd(width));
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
  for (const gameObject of gameObjects) counts[gameObject.cls] = (counts[gameObject.cls] ?? 0) + 1;
  return counts;
}

function encyclopediaJson(encyclopedia: Map<string, string[]>): string {
  const entries = [...encyclopedia].map(([id, text]): JsonEntry => {
    const quoted = text.map((paragraph) => JSON.stringify(paragraph));
    return [id, `[${quoted.join(", ")}]`];
  });
  return linePerEntry(entries);
}

function levelMapsJson(nethackDirectory: string): string {
  const entries = LEVEL_MAPS.map((level): JsonEntry => {
    const rows = levelMap(nethackDirectory, level);
    const quoted = rows.map((row) => JSON.stringify(row));
    return [level, linePerItem(quoted)];
  });
  return linePerEntry(entries);
}

function recordPerLine(records: object[]): string {
  const lines = records.map((record) => JSON.stringify(record));
  return linePerItem(lines);
}

const nethackDirectory = process.argv[2] ? resolve(process.argv[2]) : NETHACK_DIRECTORY;
const commit = runGit(nethackDirectory, ["rev-parse", "--short", "HEAD"]);
const source = { version: version(nethackDirectory), commit };
const gameObjects = buildObjects(nethackDirectory);
const monsters = buildMonsters(nethackDirectory);
const roles = buildRoles(nethackDirectory, gameObjects, monsters);
const raceIntrinsics = buildRaceIntrinsics(nethackDirectory);
const encyclopedia = buildEncyclopedia(nethackDirectory, monsters);
writeGeneratedFile("nethack-source.json", JSON.stringify(source));
writeGeneratedFile("objects.json", recordPerLine(gameObjects));
writeGeneratedFile("monsters.json", recordPerLine(monsters));
writeGeneratedFile("roles.json", recordPerLine(roles));
writeGeneratedFile("race-intrinsics.json", JSON.stringify(raceIntrinsics));
writeGeneratedFile("encyclopedia.json", encyclopediaJson(encyclopedia));
writeGeneratedFile("level-maps.json", levelMapsJson(nethackDirectory));
console.log("source", source);
console.log("objects", gameObjects.length, JSON.stringify(objectCountByClass(gameObjects)));
console.log("monsters", monsters.length, "with encyclopedia text", encyclopedia.size);
console.log("roles", roles.length);
